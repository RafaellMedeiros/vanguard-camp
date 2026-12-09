import {
  Campeonato,
  Inscricao,
  Peso,
  ResponsavelObrigatorio,
  Telefone,
  TelefoneInvalido,
} from '@vanguard-camp/domain';
import { dadosAdulto } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ImagemInvalida, InscricaoConflitante, InscricaoNaoEncontrada } from '../erros';
import type { FotoRef } from '@vanguard-camp/domain';
import type { ImagemEnviada } from '../ports';
import {
  FixedClock,
  InMemoryAuditLog,
  InMemoryCampeonatoRepository,
  InMemoryFotoStorage,
  InMemoryInscricaoRepository,
} from '../testing';
import { EditarInscricao } from './editar-inscricao';

const AGORA = new Date('2030-01-01T12:00:00Z'); // bem depois do prazo de inscrição
const IMAGEM: ImagemEnviada = { bytes: new Uint8Array([1, 2, 3]), tipo: 'image/png' };

/** Storage que gera um caminho novo a cada envio (o real pode fazê-lo). */
class FotoStorageComCaminhoUnico extends InMemoryFotoStorage {
  private n = 0;
  override async salvar(c: string, i: string, img: ImagemEnviada): Promise<FotoRef> {
    return super.salvar(c, `${i}-v${++this.n}`, img);
  }
}

describe('EditarInscricao', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let inscricoes: InMemoryInscricaoRepository;
  let fotos: InMemoryFotoStorage;
  let auditoria: InMemoryAuditLog;
  let campeonato: Campeonato;

  const montar = (storage: InMemoryFotoStorage = fotos) =>
    new EditarInscricao({
      campeonatos,
      inscricoes,
      fotos: storage,
      auditoria,
      clock: new FixedClock(AGORA),
    });

  beforeEach(async () => {
    campeonatos = new InMemoryCampeonatoRepository();
    inscricoes = new InMemoryInscricaoRepository();
    fotos = new InMemoryFotoStorage();
    auditoria = new InMemoryAuditLog();
    campeonato = dadosAdulto().campeonato;
    await campeonatos.salvar(campeonato);
    await inscricoes.salvar(Inscricao.criar(dadosAdulto()));
  });

  it('edita campos, mantém o status, registra o autor e audita — mesmo após o prazo', async () => {
    expect(campeonato.inscricoesAbertas(AGORA)).toBe(false);

    await montar().executar({
      id: 'insc-1',
      admin: 'admin-1',
      alteracoes: { nome: 'João Pereira da Silva', faixa: 'roxa', peso: 80 },
    });

    const salva = await inscricoes.porId('insc-1');
    expect(salva?.nome.valor).toBe('João Pereira da Silva');
    expect(salva?.faixa.valor).toBe('roxa');
    expect(salva?.peso).toEqual(Peso.criar(80));
    expect(salva?.status.valor).toBe('pendente');
    expect(salva?.alteradaPor).toBe('admin-1');
    expect(salva?.alteradaEm).toEqual(AGORA);
    expect(auditoria.registros).toEqual([
      { acao: 'editar', inscricaoId: 'insc-1', admin: 'admin-1', em: AGORA },
    ]);
  });

  it('remove o e-mail quando recebe null', async () => {
    await montar().executar({ id: 'insc-1', admin: 'admin-1', alteracoes: { email: null } });
    expect((await inscricoes.porId('insc-1'))?.email).toBeUndefined();
  });

  it('dado inválido → erro de domínio, nada é salvo, enviado ou auditado', async () => {
    await expect(
      montar().executar({
        id: 'insc-1',
        admin: 'admin-1',
        alteracoes: { telefone: '123' },
        foto: IMAGEM,
      }),
    ).rejects.toBeInstanceOf(TelefoneInvalido);
    expect(fotos.enviadas).toEqual([]);
    expect(auditoria.registros).toEqual([]);
  });

  it('nascimento que torna o atleta menor exige responsável', async () => {
    await expect(
      montar().executar({
        id: 'insc-1',
        admin: 'admin-1',
        alteracoes: { nascimento: '2012-01-15' },
      }),
    ).rejects.toBeInstanceOf(ResponsavelObrigatorio);
    expect((await inscricoes.porId('insc-1'))?.nascimento.iso).toBe('1995-08-10');
  });

  it('inexistente → InscricaoNaoEncontrada', async () => {
    await expect(
      montar().executar({ id: 'x', admin: 'admin-1', alteracoes: {} }),
    ).rejects.toBeInstanceOf(InscricaoNaoEncontrada);
  });

  it('trocar telefone/nascimento de uma ativa não pode duplicar outra ativa', async () => {
    await inscricoes.salvar(
      Inscricao.criar({
        ...dadosAdulto(),
        id: 'outra',
        telefone: Telefone.criar('(11) 90000-0001'),
      }),
    );
    const erro = await montar()
      .executar({ id: 'outra', admin: 'admin-1', alteracoes: { telefone: '(11) 98765-4321' } })
      .catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(InscricaoConflitante);
    expect((erro as InscricaoConflitante).inscricaoConflitanteId).toBe('insc-1');
    expect(auditoria.registros).toEqual([]);
  });

  describe('troca de foto', () => {
    it('valida a imagem antes de enviar', async () => {
      await expect(
        montar().executar({
          id: 'insc-1',
          admin: 'admin-1',
          foto: { bytes: new Uint8Array([1]), tipo: 'application/pdf' },
        }),
      ).rejects.toBeInstanceOf(ImagemInvalida);
      expect(fotos.enviadas).toEqual([]);
    });

    it('com caminho novo, guarda a nova e remove a antiga do storage', async () => {
      const storage = new FotoStorageComCaminhoUnico();
      const original = await storage.salvar('camp-1', 'insc-1', IMAGEM);
      await inscricoes.salvar(
        (await inscricoes.porId('insc-1'))!.trocarFoto(original, 'admin-0', AGORA),
      );

      await montar(storage).executar({ id: 'insc-1', admin: 'admin-1', foto: IMAGEM });

      const salva = (await inscricoes.porId('insc-1'))!;
      expect(salva.foto.caminho).not.toBe(original.caminho);
      expect(storage.existe(salva.foto)).toBe(true);
      expect(storage.existe(original)).toBe(false);
    });

    it('com o mesmo caminho (sobrescrita), não apaga a foto recém-enviada', async () => {
      const original = await fotos.salvar('camp-1', 'insc-1', IMAGEM);
      await inscricoes.salvar(
        (await inscricoes.porId('insc-1'))!.trocarFoto(original, 'admin-0', AGORA),
      );

      await montar().executar({ id: 'insc-1', admin: 'admin-1', foto: IMAGEM });

      const salva = (await inscricoes.porId('insc-1'))!;
      expect(fotos.existe(salva.foto)).toBe(true);
      expect(fotos.removidas).toEqual([]);
    });

    it('se salvar a inscrição falhar, remove a foto nova e mantém a antiga', async () => {
      const storage = new FotoStorageComCaminhoUnico();
      const original = await storage.salvar('camp-1', 'insc-1', IMAGEM);
      await inscricoes.salvar(
        (await inscricoes.porId('insc-1'))!.trocarFoto(original, 'admin-0', AGORA),
      );
      inscricoes.salvar = async () => {
        throw new Error('banco fora do ar');
      };

      await expect(
        montar(storage).executar({ id: 'insc-1', admin: 'admin-1', foto: IMAGEM }),
      ).rejects.toThrow('banco fora do ar');

      expect(storage.existe(original)).toBe(true);
      expect(storage.enviadas).toHaveLength(2);
      expect(storage.removidas).toHaveLength(1);
      expect(storage.removidas[0]).not.toBe(original.caminho);
    });
  });
});
