import { Inscricao } from '@vanguard-camp/domain';
import { dadosAdulto } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InscricaoNaoEncontrada, InscricaoConflitante } from '../erros';
import { FixedClock, InMemoryAuditLog, InMemoryInscricaoRepository } from '../testing';
import { AlterarStatus } from './alterar-status';

const AGORA = new Date('2026-12-10T12:00:00Z');
const T0 = new Date('2026-12-09T15:00:00Z');

describe('AlterarStatus', () => {
  let inscricoes: InMemoryInscricaoRepository;
  let auditoria: InMemoryAuditLog;
  let casoDeUso: AlterarStatus;

  const recusada = (id: string) =>
    Inscricao.criar({ ...dadosAdulto(), id }).recusar('engano', 'admin-0', T0);

  beforeEach(() => {
    inscricoes = new InMemoryInscricaoRepository();
    auditoria = new InMemoryAuditLog();
    casoDeUso = new AlterarStatus({ inscricoes, auditoria, clock: new FixedClock(AGORA) });
  });

  it('reabre uma recusada para pendente, limpa o motivo e audita como "reabrir"', async () => {
    await inscricoes.salvar(recusada('a'));

    await casoDeUso.executar({ id: 'a', status: 'pendente', admin: 'admin-1' });

    const salva = await inscricoes.porId('a');
    expect(salva?.status.valor).toBe('pendente');
    expect(salva?.motivoRecusa).toBeUndefined();
    expect(auditoria.registros).toEqual([
      { acao: 'reabrir', inscricaoId: 'a', admin: 'admin-1', em: AGORA },
    ]);
  });

  it('aprovada pode voltar para pendente (correção de engano)', async () => {
    await inscricoes.salvar(Inscricao.criar({ ...dadosAdulto(), id: 'a' }).aprovar('admin-0', T0));
    await casoDeUso.executar({ id: 'a', status: 'pendente', admin: 'admin-1' });
    expect((await inscricoes.porId('a'))?.status.valor).toBe('pendente');
  });

  it('pode ir direto de recusada para aprovada', async () => {
    await inscricoes.salvar(recusada('a'));
    await casoDeUso.executar({ id: 'a', status: 'aprovada', admin: 'admin-1' });
    expect((await inscricoes.porId('a'))?.status.valor).toBe('aprovada');
  });

  it('pode recusar uma aprovada informando o motivo', async () => {
    await inscricoes.salvar(Inscricao.criar({ ...dadosAdulto(), id: 'a' }).aprovar('admin-0', T0));
    await casoDeUso.executar({
      id: 'a',
      status: 'recusada',
      motivo: 'dados falsos',
      admin: 'admin-1',
    });
    const salva = await inscricoes.porId('a');
    expect([salva?.status.valor, salva?.motivoRecusa]).toEqual(['recusada', 'dados falsos']);
  });

  it.each(['pendente', 'aprovada'] as const)(
    'reabrir recusada como %s é bloqueado se já existe outra ativa com o mesmo telefone + nascimento',
    async (status) => {
      await inscricoes.salvar(recusada('a'));
      await inscricoes.salvar(Inscricao.criar({ ...dadosAdulto(), id: 'b' }));

      const erro = await casoDeUso
        .executar({ id: 'a', status, admin: 'admin-1' })
        .catch((e: unknown) => e);

      expect(erro).toBeInstanceOf(InscricaoConflitante);
      expect((erro as InscricaoConflitante).inscricaoConflitanteId).toBe('b');
      expect((await inscricoes.porId('a'))?.status.valor).toBe('recusada');
      expect(auditoria.registros).toEqual([]);
    },
  );

  it('inscrição inexistente → InscricaoNaoEncontrada', async () => {
    await expect(
      casoDeUso.executar({ id: 'x', status: 'pendente', admin: 'admin-1' }),
    ).rejects.toBeInstanceOf(InscricaoNaoEncontrada);
  });
});
