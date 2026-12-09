import { Campeonato } from '@vanguard-camp/domain';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CampeonatoRepository } from '../ports';

function campeonato(id: string, extra: { dataEvento?: string; ativo?: boolean } = {}): Campeonato {
  return Campeonato.criar({
    id,
    nome: `Campeonato ${id}`,
    dataEvento: extra.dataEvento ?? '2027-03-20',
    prazoInscricao: new Date('2027-03-01T02:59:59Z'),
    contatoOrganizacao: 'organizacao@vanguard.com.br',
    termo: { versao: 'v1', texto: 'Termo provisório' },
    ativo: extra.ativo ?? false,
  });
}

/** Suíte de contrato: qualquer implementação de `CampeonatoRepository` deve passar. */
export function testarContratoCampeonatoRepository(
  nome: string,
  criarRepositorio: () => CampeonatoRepository,
): void {
  describe(`contrato CampeonatoRepository — ${nome}`, () => {
    let repo: CampeonatoRepository;
    beforeEach(() => {
      repo = criarRepositorio();
    });

    it('salva e recupera por id', async () => {
      await repo.salvar(campeonato('c1'));
      const lido = await repo.porId('c1');
      expect(lido?.nome).toBe('Campeonato c1');
      expect(lido?.termo.versao).toBe('v1');
    });

    it('devolve undefined para id inexistente', async () => {
      expect(await repo.porId('nao-existe')).toBeUndefined();
    });

    it('salvar com o mesmo id substitui o campeonato', async () => {
      await repo.salvar(campeonato('c1'));
      await repo.salvar(campeonato('c1', { dataEvento: '2027-05-01' }));
      expect((await repo.porId('c1'))?.dataEvento.iso).toBe('2027-05-01');
      expect(await repo.listar()).toHaveLength(1);
    });

    describe('obterAtivo', () => {
      it('devolve undefined quando não há campeonato ativo', async () => {
        await repo.salvar(campeonato('c1'));
        expect(await repo.obterAtivo()).toBeUndefined();
      });

      it('devolve o campeonato ativo', async () => {
        await repo.salvar(campeonato('c1'));
        await repo.salvar(campeonato('c2', { ativo: true }));
        expect((await repo.obterAtivo())?.id).toBe('c2');
      });

      it('ativar um campeonato desativa o que estava ativo', async () => {
        await repo.salvar(campeonato('c1', { ativo: true }));
        await repo.salvar(campeonato('c2', { ativo: true }));
        expect((await repo.obterAtivo())?.id).toBe('c2');
        expect((await repo.porId('c1'))?.ativo).toBe(false);
      });

      it('reativar o mesmo campeonato o mantém ativo', async () => {
        await repo.salvar(campeonato('c1', { ativo: true }));
        await repo.salvar(campeonato('c1', { ativo: true }));
        expect((await repo.obterAtivo())?.id).toBe('c1');
      });

      it('desativar o ativo deixa o sistema sem campeonato ativo', async () => {
        await repo.salvar(campeonato('c1', { ativo: true }));
        await repo.salvar(campeonato('c1', { ativo: false }));
        expect(await repo.obterAtivo()).toBeUndefined();
      });

      it('salvar um inativo não mexe no ativo', async () => {
        await repo.salvar(campeonato('c1', { ativo: true }));
        await repo.salvar(campeonato('c2'));
        expect((await repo.obterAtivo())?.id).toBe('c1');
      });
    });

    describe('listar', () => {
      it('lista do evento mais recente para o mais antigo', async () => {
        await repo.salvar(campeonato('antigo', { dataEvento: '2026-03-20' }));
        await repo.salvar(campeonato('novo', { dataEvento: '2027-03-20' }));
        await repo.salvar(campeonato('meio', { dataEvento: '2026-09-01' }));
        expect((await repo.listar()).map((c) => c.id)).toEqual(['novo', 'meio', 'antigo']);
      });

      it('devolve lista vazia sem campeonatos', async () => {
        expect(await repo.listar()).toEqual([]);
      });
    });
  });
}
