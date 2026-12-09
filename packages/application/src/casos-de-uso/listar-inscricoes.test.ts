import { Inscricao, NomeCompleto, Telefone } from '@vanguard-camp/domain';
import { dadosAdulto } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InscricaoNaoEncontrada, SemCampeonatoAtivo } from '../erros';
import {
  InMemoryCampeonatoRepository,
  InMemoryFotoStorage,
  InMemoryInscricaoRepository,
} from '../testing';
import { ListarInscricoes } from './listar-inscricoes';
import { ObterDetalheInscricao } from './obter-detalhe-inscricao';

const T0 = new Date('2026-12-09T15:00:00Z');

describe('ListarInscricoes / ObterDetalheInscricao', () => {
  let campeonatos: InMemoryCampeonatoRepository;
  let inscricoes: InMemoryInscricaoRepository;
  let fotos: InMemoryFotoStorage;

  const nova = (id: string, nome: string, tel: string, minutos: number) =>
    Inscricao.criar({
      ...dadosAdulto(),
      id,
      nome: NomeCompleto.criar(nome),
      telefone: Telefone.criar(tel),
      criadaEm: new Date(T0.getTime() + minutos * 60_000),
      aceiteEm: T0,
    });

  beforeEach(async () => {
    campeonatos = new InMemoryCampeonatoRepository();
    inscricoes = new InMemoryInscricaoRepository();
    fotos = new InMemoryFotoStorage();
  });

  describe('ListarInscricoes', () => {
    beforeEach(async () => {
      await campeonatos.salvar(dadosAdulto().campeonato);
      await inscricoes.salvar(nova('a', 'Ana Lima', '(11) 90000-0001', 0));
      await inscricoes.salvar(
        nova('b', 'José Álvares', '(11) 90000-0002', 1).aprovar('admin-1', T0),
      );
    });

    it('lista as inscrições do campeonato ativo, da mais recente para a mais antiga', async () => {
      const lista = await new ListarInscricoes({ campeonatos, inscricoes }).executar();
      expect(lista.map((i) => i.id)).toEqual(['b', 'a']);
    });

    it('filtra por status', async () => {
      const lista = await new ListarInscricoes({ campeonatos, inscricoes }).executar({
        status: 'aprovada',
      });
      expect(lista.map((i) => i.id)).toEqual(['b']);
    });

    it('busca por nome sem diferenciar maiúsculas nem acentos', async () => {
      const lista = await new ListarInscricoes({ campeonatos, inscricoes }).executar({
        busca: 'JOSE alvares',
      });
      expect(lista.map((i) => i.id)).toEqual(['b']);
    });

    it('aceita um campeonato específico (histórico de edições anteriores)', async () => {
      const lista = await new ListarInscricoes({ campeonatos, inscricoes }).executar({
        campeonatoId: 'outro',
      });
      expect(lista).toEqual([]);
    });

    it('sem campeonato ativo nem campeonatoId informado → SemCampeonatoAtivo', async () => {
      await expect(
        new ListarInscricoes({
          campeonatos: new InMemoryCampeonatoRepository(),
          inscricoes,
        }).executar(),
      ).rejects.toBeInstanceOf(SemCampeonatoAtivo);
    });
  });

  describe('ObterDetalheInscricao', () => {
    it('devolve a inscrição completa e a URL assinada da foto', async () => {
      const inscricao = nova('a', 'Ana Lima', '(11) 90000-0001', 0);
      // a fixture aponta a foto para camp-1/insc-1.webp
      await fotos.salvar('camp-1', 'insc-1', {
        bytes: new Uint8Array([1]),
        tipo: 'image/webp',
      });
      await inscricoes.salvar(inscricao);

      const detalhe = await new ObterDetalheInscricao({ inscricoes, fotos }).executar('a');

      expect(detalhe.inscricao.id).toBe('a');
      expect(detalhe.fotoUrl).toBe(await fotos.urlAssinada(inscricao.foto));
    });

    it('inexistente → InscricaoNaoEncontrada', async () => {
      await expect(
        new ObterDetalheInscricao({ inscricoes, fotos }).executar('x'),
      ).rejects.toBeInstanceOf(InscricaoNaoEncontrada);
    });
  });
});
