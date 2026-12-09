import { Campeonato, ResponsavelObrigatorio, TelefoneInvalido } from '@vanguard-camp/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  FixedClock,
  InMemoryCampeonatoRepository,
  InMemoryFotoStorage,
  InMemoryInscricaoRepository,
  SequentialIdGenerator,
} from '../testing';
import {
  ImagemInvalida,
  InscricaoDuplicada,
  InscricoesEncerradas,
  SemCampeonatoAtivo,
  TermoNaoAceito,
} from '../erros';
import { RealizarInscricao, type PedidoInscricao } from './realizar-inscricao';

const campeonato = (sobrescrever: Partial<Parameters<typeof Campeonato.criar>[0]> = {}) =>
  Campeonato.criar({
    id: 'camp-1',
    nome: 'Vanguard Camp 2027',
    dataEvento: '2027-03-20',
    prazoInscricao: new Date('2027-03-01T02:59:59Z'),
    contatoOrganizacao: 'organizacao@vanguard.com.br',
    termo: { versao: 'v2', texto: 'Termo' },
    ativo: true,
    ...sobrescrever,
  });

const imagem = (sobrescrever = {}) => ({
  bytes: new Uint8Array([1, 2, 3]),
  tipo: 'image/jpeg',
  ...sobrescrever,
});

const pedidoAdulto = (): PedidoInscricao => ({
  nome: 'João da Silva',
  telefone: '(11) 98765-4321',
  nascimento: '1995-08-10',
  sexo: 'masculino',
  faixa: 'azul',
  peso: 76.5,
  academia: 'Vanguard',
  email: 'joao@exemplo.com',
  aceiteTermo: true,
  foto: imagem(),
});

const pedidoMenor = (): PedidoInscricao => ({
  ...pedidoAdulto(),
  nascimento: '2012-01-15',
  faixa: 'amarela',
  responsavel: { nome: 'Ana Souza', telefone: '(11) 91234-5678', parentesco: 'mae' },
});

describe('RealizarInscricao', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let inscricoes: InMemoryInscricaoRepository;
  let fotos: InMemoryFotoStorage;
  let clock: FixedClock;
  let casoDeUso: RealizarInscricao;

  beforeEach(async () => {
    campeonatos = new InMemoryCampeonatoRepository();
    inscricoes = new InMemoryInscricaoRepository();
    fotos = new InMemoryFotoStorage();
    clock = new FixedClock(new Date('2026-12-09T15:00:00Z'));
    casoDeUso = new RealizarInscricao({
      campeonatos,
      inscricoes,
      fotos,
      clock,
      ids: new SequentialIdGenerator('insc'),
    });
    await campeonatos.salvar(campeonato());
  });

  it('sem campeonato ativo → SemCampeonatoAtivo', async () => {
    await campeonatos.salvar(campeonato({ ativo: false }));
    await expect(casoDeUso.executar(pedidoAdulto())).rejects.toBeInstanceOf(SemCampeonatoAtivo);
  });

  it('prazo vencido → InscricoesEncerradas e nada é salvo', async () => {
    clock.definir(new Date('2027-03-01T03:00:00Z'));
    await expect(casoDeUso.executar(pedidoAdulto())).rejects.toBeInstanceOf(InscricoesEncerradas);
    expect(await inscricoes.listar('camp-1')).toHaveLength(0);
    expect(fotos.enviadas).toHaveLength(0);
  });

  it('aceita no último instante do prazo', async () => {
    clock.definir(new Date('2027-03-01T02:59:59Z'));
    await expect(casoDeUso.executar(pedidoAdulto())).resolves.toBeDefined();
  });

  it.each([
    ['tipo não permitido', { tipo: 'image/gif' }],
    ['PDF', { tipo: 'application/pdf' }],
    ['acima de 5 MB', { bytes: new Uint8Array(5 * 1024 * 1024 + 1) }],
    ['vazia', { bytes: new Uint8Array(0) }],
  ])('foto inválida (%s) → ImagemInvalida', async (_nome, alteracao) => {
    const pedido = { ...pedidoAdulto(), foto: imagem(alteracao) };
    await expect(casoDeUso.executar(pedido)).rejects.toBeInstanceOf(ImagemInvalida);
    expect(await inscricoes.listar('camp-1')).toHaveLength(0);
    expect(fotos.enviadas).toHaveLength(0);
  });

  it.each(['image/jpeg', 'image/png', 'image/webp'])('aceita foto %s de até 5 MB', async (tipo) => {
    const foto = imagem({ tipo, bytes: new Uint8Array(5 * 1024 * 1024) });
    await expect(casoDeUso.executar({ ...pedidoAdulto(), foto })).resolves.toBeDefined();
  });

  it('sem aceitar o termo → TermoNaoAceito', async () => {
    await expect(
      casoDeUso.executar({ ...pedidoAdulto(), aceiteTermo: false }),
    ).rejects.toBeInstanceOf(TermoNaoAceito);
    expect(fotos.enviadas).toHaveLength(0);
  });

  it('sucesso: salva pendente com a versão do termo, aceite e foto', async () => {
    const resultado = await casoDeUso.executar(pedidoAdulto());
    expect(resultado).toEqual({ inscricaoId: 'insc-1', status: 'pendente' });

    const salva = await inscricoes.porId('insc-1');
    expect(salva?.status.valor).toBe('pendente');
    expect(salva?.campeonatoId).toBe('camp-1');
    expect(salva?.telefone.valor).toBe('11987654321');
    expect(salva?.consentimento.versao).toBe('v2');
    expect(salva?.consentimento.aceitoEm).toEqual(new Date('2026-12-09T15:00:00Z'));
    expect(salva?.consentimento.aceitoPeloResponsavel).toBe(false);
    expect(salva?.criadaEm).toEqual(new Date('2026-12-09T15:00:00Z'));
    expect(fotos.enviadas).toEqual(['camp-1/insc-1.webp']);
    expect(salva?.foto.caminho).toBe('camp-1/insc-1.webp');
  });

  it('menor com responsável: aceite registrado como do responsável', async () => {
    await casoDeUso.executar(pedidoMenor());
    const salva = await inscricoes.porId('insc-1');
    expect(salva?.consentimento.aceitoPeloResponsavel).toBe(true);
    expect(salva?.responsavel?.nome.valor).toBe('Ana Souza');
  });

  it('menor sem responsável → ResponsavelObrigatorio e a foto enviada é removida', async () => {
    const semResponsavel = pedidoMenor();
    delete semResponsavel.responsavel;
    await expect(casoDeUso.executar(semResponsavel)).rejects.toBeInstanceOf(ResponsavelObrigatorio);
    expect(await inscricoes.listar('camp-1')).toHaveLength(0);
    expect(fotos.removidas).toEqual(fotos.enviadas);
  });

  it('dados inválidos de domínio sobem como erro de domínio, sem enviar foto', async () => {
    await expect(casoDeUso.executar({ ...pedidoAdulto(), telefone: '123' })).rejects.toBeInstanceOf(
      TelefoneInvalido,
    );
    expect(fotos.enviadas).toHaveLength(0);
  });

  describe('duplicidade', () => {
    it('bloqueia se já existe inscrição pendente com o mesmo telefone + nascimento', async () => {
      await casoDeUso.executar(pedidoAdulto());
      const erro = await casoDeUso.executar(pedidoAdulto()).catch((e: unknown) => e);
      expect(erro).toBeInstanceOf(InscricaoDuplicada);
      expect(await inscricoes.listar('camp-1')).toHaveLength(1);
      expect(fotos.enviadas).toHaveLength(1);
    });

    it('bloqueia também se a existente já foi aprovada, mesmo com telefone mascarado diferente', async () => {
      await casoDeUso.executar(pedidoAdulto());
      const existente = await inscricoes.porId('insc-1');
      await inscricoes.salvar(existente!.aprovar('admin', clock.agora()));
      await expect(
        casoDeUso.executar({ ...pedidoAdulto(), telefone: '11987654321' }),
      ).rejects.toBeInstanceOf(InscricaoDuplicada);
    });

    it('permite nova inscrição se a anterior foi recusada', async () => {
      await casoDeUso.executar(pedidoAdulto());
      const existente = await inscricoes.porId('insc-1');
      await inscricoes.salvar(existente!.recusar('Foto ruim', 'admin', clock.agora()));
      await expect(casoDeUso.executar(pedidoAdulto())).resolves.toEqual({
        inscricaoId: 'insc-2',
        status: 'pendente',
      });
    });

    it('não colide com inscrição de outro campeonato', async () => {
      await casoDeUso.executar(pedidoAdulto());
      await campeonatos.salvar(campeonato({ id: 'camp-2', nome: 'Outro' }));
      await expect(casoDeUso.executar(pedidoAdulto())).resolves.toBeDefined();
      expect((await inscricoes.porId('insc-2'))?.campeonatoId).toBe('camp-2');
    });

    it('mesmo telefone com data de nascimento diferente (irmãos) é permitido', async () => {
      await casoDeUso.executar(pedidoAdulto());
      await expect(
        casoDeUso.executar({ ...pedidoAdulto(), nascimento: '1997-02-01' }),
      ).resolves.toBeDefined();
    });
  });
});
