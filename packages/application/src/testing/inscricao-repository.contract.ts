import {
  Campeonato,
  DataNascimento,
  Inscricao,
  NomeCompleto,
  Telefone,
} from '@vanguard-camp/domain';
import { dadosAdulto, dadosMenor } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { InscricaoRepository } from '../ports';

const T0 = new Date('2026-12-09T15:00:00Z');
const minutos = (n: number) => new Date(T0.getTime() + n * 60_000);

/** Cria uma inscrição de adulto, variando só o que o teste precisa. */
function adulto(
  id: string,
  extra: {
    nome?: string;
    telefone?: string;
    nascimento?: string;
    campeonatoId?: string;
    em?: Date;
  } = {},
): Inscricao {
  const base = dadosAdulto();
  const campeonato =
    extra.campeonatoId === undefined
      ? base.campeonato
      : Campeonato.criar({
          id: extra.campeonatoId,
          nome: base.campeonato.nome,
          dataEvento: base.campeonato.dataEvento.iso,
          prazoInscricao: base.campeonato.prazoInscricao,
          contatoOrganizacao: base.campeonato.contatoOrganizacao,
          termo: base.campeonato.termo,
          ativo: true,
        });
  return Inscricao.criar({
    ...base,
    id,
    campeonato,
    ...(extra.nome ? { nome: NomeCompleto.criar(extra.nome) } : {}),
    ...(extra.telefone ? { telefone: Telefone.criar(extra.telefone) } : {}),
    ...(extra.nascimento ? { nascimento: DataNascimento.criar(extra.nascimento) } : {}),
    criadaEm: extra.em ?? T0,
    aceiteEm: extra.em ?? T0,
  });
}

/** Suíte de contrato: qualquer implementação de `InscricaoRepository` deve passar. */
export function testarContratoInscricaoRepository(
  nome: string,
  criarRepositorio: () => InscricaoRepository,
): void {
  describe(`contrato InscricaoRepository — ${nome}`, () => {
    let repo: InscricaoRepository;
    beforeEach(() => {
      repo = criarRepositorio();
    });

    it('salva e recupera por id, preservando os dados', async () => {
      const insc = Inscricao.criar(dadosMenor());
      await repo.salvar(insc);
      const lida = await repo.porId('insc-2');
      expect(lida?.nome.valor).toBe('Pedro Souza');
      expect(lida?.responsavel?.nome.valor).toBe('Ana Souza');
      expect(lida?.status.valor).toBe('pendente');
    });

    it('devolve undefined para id inexistente', async () => {
      expect(await repo.porId('nao-existe')).toBeUndefined();
    });

    it('salvar com o mesmo id substitui a inscrição', async () => {
      const insc = adulto('a');
      await repo.salvar(insc);
      await repo.salvar(insc.aprovar('admin-1', minutos(5)));
      expect((await repo.porId('a'))?.status.valor).toBe('aprovada');
      expect(await repo.listar('camp-1')).toHaveLength(1);
    });

    describe('buscarAtivaPor', () => {
      const tel = Telefone.criar('(11) 98765-4321');
      const nasc = DataNascimento.criar('1995-08-10');

      it('acha inscrição pendente do mesmo telefone + nascimento', async () => {
        await repo.salvar(adulto('a'));
        expect((await repo.buscarAtivaPor('camp-1', tel, nasc))?.id).toBe('a');
      });

      it('acha inscrição aprovada', async () => {
        await repo.salvar(adulto('a').aprovar('admin-1', minutos(1)));
        expect((await repo.buscarAtivaPor('camp-1', tel, nasc))?.id).toBe('a');
      });

      it('ignora inscrição recusada', async () => {
        await repo.salvar(adulto('a').recusar('foto ruim', 'admin-1', minutos(1)));
        expect(await repo.buscarAtivaPor('camp-1', tel, nasc)).toBeUndefined();
      });

      it('exige telefone E nascimento iguais', async () => {
        await repo.salvar(adulto('a'));
        expect(
          await repo.buscarAtivaPor('camp-1', Telefone.criar('(11) 90000-0000'), nasc),
        ).toBeUndefined();
        expect(
          await repo.buscarAtivaPor('camp-1', tel, DataNascimento.criar('1995-08-11')),
        ).toBeUndefined();
      });

      it('não considera outro campeonato', async () => {
        await repo.salvar(adulto('a', { campeonatoId: 'camp-2' }));
        expect(await repo.buscarAtivaPor('camp-1', tel, nasc)).toBeUndefined();
      });

      it('ignora a própria inscrição quando excetoId é informado', async () => {
        await repo.salvar(adulto('a'));
        expect(await repo.buscarAtivaPor('camp-1', tel, nasc, 'a')).toBeUndefined();
        await repo.salvar(adulto('b', { em: minutos(1) }));
        expect((await repo.buscarAtivaPor('camp-1', tel, nasc, 'a'))?.id).toBe('b');
      });
    });

    describe('maisRecentePor', () => {
      const tel = Telefone.criar('(11) 98765-4321');
      const nasc = DataNascimento.criar('1995-08-10');

      it('devolve a mais recente, mesmo recusada', async () => {
        await repo.salvar(adulto('antiga', { em: T0 }));
        await repo.salvar(adulto('nova', { em: minutos(10) }).recusar('x', 'admin-1', minutos(11)));
        expect((await repo.maisRecentePor('camp-1', tel, nasc))?.id).toBe('nova');
      });

      it('devolve undefined quando não há inscrição', async () => {
        expect(await repo.maisRecentePor('camp-1', tel, nasc)).toBeUndefined();
      });

      it('não considera outro campeonato nem outro nascimento', async () => {
        await repo.salvar(adulto('outro-camp', { campeonatoId: 'camp-2' }));
        await repo.salvar(adulto('outro-nasc', { nascimento: '1990-01-01' }));
        expect(await repo.maisRecentePor('camp-1', tel, nasc)).toBeUndefined();
      });
    });

    describe('listar', () => {
      beforeEach(async () => {
        await repo.salvar(
          adulto('a', { nome: 'Ana Lima', telefone: '(11) 90000-0001', em: minutos(0) }),
        );
        await repo.salvar(
          adulto('b', { nome: 'Bruno Lima', telefone: '(11) 90000-0002', em: minutos(1) }).aprovar(
            'admin-1',
            minutos(2),
          ),
        );
        await repo.salvar(
          adulto('c', {
            nome: 'Carlos Souza',
            telefone: '(11) 90000-0003',
            em: minutos(2),
          }).recusar('x', 'admin-1', minutos(3)),
        );
        await repo.salvar(adulto('d', { nome: 'Outro Camp', campeonatoId: 'camp-2' }));
      });

      it('lista só o campeonato pedido, da mais recente para a mais antiga', async () => {
        expect((await repo.listar('camp-1')).map((i) => i.id)).toEqual(['c', 'b', 'a']);
      });

      it('filtra por status', async () => {
        expect((await repo.listar('camp-1', { status: 'aprovada' })).map((i) => i.id)).toEqual([
          'b',
        ]);
      });

      it('busca por trecho do nome sem diferenciar maiúsculas', async () => {
        expect((await repo.listar('camp-1', { busca: 'lIMa' })).map((i) => i.id)).toEqual([
          'b',
          'a',
        ]);
      });

      it('busca sem diferenciar acentos, nos dois sentidos', async () => {
        await repo.salvar(
          adulto('e', { nome: 'José Álvares', telefone: '(11) 90000-0005', em: minutos(5) }),
        );
        expect((await repo.listar('camp-1', { busca: 'jose alvares' })).map((i) => i.id)).toEqual([
          'e',
        ]);
        expect((await repo.listar('camp-1', { busca: 'ÁLVARES' })).map((i) => i.id)).toEqual(['e']);
        expect((await repo.listar('camp-1', { busca: 'brúno' })).map((i) => i.id)).toEqual(['b']);
      });

      it('combina status e busca', async () => {
        expect(
          (await repo.listar('camp-1', { status: 'pendente', busca: 'lima' })).map((i) => i.id),
        ).toEqual(['a']);
      });

      it('devolve lista vazia quando nada confere', async () => {
        expect(await repo.listar('camp-1', { busca: 'zzz' })).toEqual([]);
      });
    });

    describe('remover', () => {
      it('remove a inscrição', async () => {
        await repo.salvar(adulto('a'));
        await repo.remover('a');
        expect(await repo.porId('a')).toBeUndefined();
      });

      it('não falha para id inexistente', async () => {
        await expect(repo.remover('nao-existe')).resolves.toBeUndefined();
      });
    });
  });
}
