import { CampeonatoInvalido } from '@vanguard-camp/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import { CampeonatoNaoEncontrado, TermoSemNovaVersao } from '../erros';
import { InMemoryCampeonatoRepository, SequentialIdGenerator } from '../testing';
import { AtivarCampeonato } from './ativar-campeonato';
import { CriarCampeonato, TERMO_PADRAO } from './criar-campeonato';
import { EditarCampeonato } from './editar-campeonato';

const PEDIDO = {
  nome: 'Copa Vanguard 2027',
  dataEvento: '2027-03-20',
  prazoInscricao: new Date('2027-03-10T02:59:59Z'),
  contatoOrganizacao: 'WhatsApp (11) 91234-5678',
};

describe('gerenciar campeonatos', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let criar: CriarCampeonato;

  beforeEach(() => {
    campeonatos = new InMemoryCampeonatoRepository();
    criar = new CriarCampeonato({ campeonatos, ids: new SequentialIdGenerator('camp') });
  });

  describe('CriarCampeonato', () => {
    it('cria inativo, com o termo provisório padrão quando nenhum é informado', async () => {
      const { campeonatoId } = await criar.executar(PEDIDO);

      const salvo = await campeonatos.porId(campeonatoId);
      expect(salvo?.nome).toBe('Copa Vanguard 2027');
      expect(salvo?.ativo).toBe(false);
      expect(salvo?.termo).toEqual(TERMO_PADRAO);
      expect(await campeonatos.obterAtivo()).toBeUndefined();
    });

    it('o termo padrão é provisório, tem versão e fala de dados pessoais e do responsável de menores', () => {
      expect(TERMO_PADRAO.versao.trim()).not.toBe('');
      expect(TERMO_PADRAO.texto).toMatch(/provisório/i);
      expect(TERMO_PADRAO.texto).toMatch(/responsável/i);
      expect(TERMO_PADRAO.texto).not.toMatch(/pagamento|taxa/i);
    });

    it('usa o termo informado', async () => {
      const termo = { versao: '2', texto: 'Termo revisado pelo jurídico' };
      const { campeonatoId } = await criar.executar({ ...PEDIDO, termo });
      expect((await campeonatos.porId(campeonatoId))?.termo).toEqual(termo);
    });

    it('dados inválidos → erro de domínio e nada é salvo', async () => {
      await expect(criar.executar({ ...PEDIDO, nome: '  ' })).rejects.toBeInstanceOf(
        CampeonatoInvalido,
      );
      expect(await campeonatos.listar()).toEqual([]);
    });
  });

  describe('EditarCampeonato', () => {
    let id: string;
    let editar: EditarCampeonato;

    beforeEach(async () => {
      id = (await criar.executar(PEDIDO)).campeonatoId;
      editar = new EditarCampeonato({ campeonatos });
    });

    it('altera só os campos informados e mantém o estado ativo', async () => {
      await new AtivarCampeonato({ campeonatos }).executar({ id });

      await editar.executar({
        id,
        alteracoes: { nome: 'Copa Vanguard Open', dataEvento: '2027-04-03' },
      });

      const salvo = await campeonatos.porId(id);
      expect(salvo?.nome).toBe('Copa Vanguard Open');
      expect(salvo?.dataEvento.iso).toBe('2027-04-03');
      expect(salvo?.contatoOrganizacao).toBe(PEDIDO.contatoOrganizacao);
      expect(salvo?.prazoInscricao).toEqual(PEDIDO.prazoInscricao);
      expect(salvo?.ativo).toBe(true);
    });

    it('trocar o texto do termo exige nova versão', async () => {
      await expect(
        editar.executar({
          id,
          alteracoes: { termo: { versao: TERMO_PADRAO.versao, texto: 'Outro texto' } },
        }),
      ).rejects.toBeInstanceOf(TermoSemNovaVersao);
      expect((await campeonatos.porId(id))?.termo).toEqual(TERMO_PADRAO);
    });

    it('aceita termo com texto e versão novos', async () => {
      const termo = { versao: '2', texto: 'Outro texto' };
      await editar.executar({ id, alteracoes: { termo } });
      expect((await campeonatos.porId(id))?.termo).toEqual(termo);
    });

    it('dado inválido → erro de domínio e o campeonato fica como estava', async () => {
      await expect(
        editar.executar({ id, alteracoes: { contatoOrganizacao: '' } }),
      ).rejects.toBeInstanceOf(CampeonatoInvalido);
      expect((await campeonatos.porId(id))?.contatoOrganizacao).toBe(PEDIDO.contatoOrganizacao);
    });

    it('inexistente → CampeonatoNaoEncontrado', async () => {
      await expect(editar.executar({ id: 'x', alteracoes: {} })).rejects.toBeInstanceOf(
        CampeonatoNaoEncontrado,
      );
    });
  });

  describe('AtivarCampeonato', () => {
    it('ativar um campeonato desativa o anterior (só um ativo por vez)', async () => {
      const a = (await criar.executar(PEDIDO)).campeonatoId;
      const b = (await criar.executar({ ...PEDIDO, nome: 'Outra Copa' })).campeonatoId;
      const ativar = new AtivarCampeonato({ campeonatos });

      await ativar.executar({ id: a });
      expect((await campeonatos.obterAtivo())?.id).toBe(a);

      await ativar.executar({ id: b });
      expect((await campeonatos.obterAtivo())?.id).toBe(b);
      expect((await campeonatos.porId(a))?.ativo).toBe(false);
    });

    it('ativar quem já está ativo é inofensivo', async () => {
      const a = (await criar.executar(PEDIDO)).campeonatoId;
      const ativar = new AtivarCampeonato({ campeonatos });
      await ativar.executar({ id: a });
      await ativar.executar({ id: a });
      expect((await campeonatos.obterAtivo())?.id).toBe(a);
    });

    it('inexistente → CampeonatoNaoEncontrado', async () => {
      await expect(
        new AtivarCampeonato({ campeonatos }).executar({ id: 'x' }),
      ).rejects.toBeInstanceOf(CampeonatoNaoEncontrado);
    });
  });
});
