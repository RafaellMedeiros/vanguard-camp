import { Inscricao } from '@vanguard-camp/domain';
import { dadosAdulto } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InscricaoNaoEncontrada } from '../erros';
import {
  FixedClock,
  InMemoryAuditLog,
  InMemoryFotoStorage,
  InMemoryInscricaoRepository,
} from '../testing';
import { ExcluirInscricao } from './excluir-inscricao';

const AGORA = new Date('2026-12-10T12:00:00Z');

describe('ExcluirInscricao', () => {
  let inscricoes: InMemoryInscricaoRepository;
  let fotos: InMemoryFotoStorage;
  let auditoria: InMemoryAuditLog;
  let casoDeUso: ExcluirInscricao;
  let inscricao: Inscricao;

  beforeEach(async () => {
    inscricoes = new InMemoryInscricaoRepository();
    fotos = new InMemoryFotoStorage();
    auditoria = new InMemoryAuditLog();
    casoDeUso = new ExcluirInscricao({
      inscricoes,
      fotos,
      auditoria,
      clock: new FixedClock(AGORA),
    });
    inscricao = Inscricao.criar(dadosAdulto());
    // a fixture aponta a foto para camp-1/insc-1.webp
    await fotos.salvar('camp-1', 'insc-1', { bytes: new Uint8Array([1]), tipo: 'image/webp' });
    await inscricoes.salvar(inscricao);
  });

  it('remove o registro e a foto', async () => {
    await casoDeUso.executar({ id: 'insc-1', admin: 'admin-1' });

    expect(await inscricoes.porId('insc-1')).toBeUndefined();
    expect(fotos.existe(inscricao.foto)).toBe(false);
  });

  it('a auditoria guarda só {ação, id, admin, data}, sem dados pessoais', async () => {
    await casoDeUso.executar({ id: 'insc-1', admin: 'admin-1' });

    expect(auditoria.registros).toEqual([
      { acao: 'excluir', inscricaoId: 'insc-1', admin: 'admin-1', em: AGORA },
    ]);
    const json = JSON.stringify(auditoria.registros);
    for (const proibido of ['João', 'Silva', '11987654321', '1995-08-10', 'joao@exemplo.com']) {
      expect(json).not.toContain(proibido);
    }
  });

  it('inexistente → InscricaoNaoEncontrada, sem auditar', async () => {
    await expect(casoDeUso.executar({ id: 'x', admin: 'admin-1' })).rejects.toBeInstanceOf(
      InscricaoNaoEncontrada,
    );
    expect(auditoria.registros).toEqual([]);
  });

  it('se remover a foto falhar, o registro é mantido (nada de foto órfã sem dono)', async () => {
    fotos.remover = async () => {
      throw new Error('storage fora do ar');
    };
    await expect(casoDeUso.executar({ id: 'insc-1', admin: 'admin-1' })).rejects.toThrow(
      'storage fora do ar',
    );
    expect(await inscricoes.porId('insc-1')).toBeDefined();
    expect(auditoria.registros).toEqual([]);
  });
});
