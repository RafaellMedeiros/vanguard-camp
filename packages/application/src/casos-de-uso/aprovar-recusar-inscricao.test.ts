import { Inscricao, MotivoRecusaObrigatorio } from '@vanguard-camp/domain';
import { dadosAdulto } from '@vanguard-camp/domain/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { InscricaoNaoEncontrada } from '../erros';
import { FixedClock, InMemoryAuditLog, InMemoryInscricaoRepository } from '../testing';
import { AprovarInscricao } from './aprovar-inscricao';
import { RecusarInscricao } from './recusar-inscricao';

const AGORA = new Date('2026-12-10T12:00:00Z');

describe('AprovarInscricao / RecusarInscricao', () => {
  let inscricoes: InMemoryInscricaoRepository;
  let auditoria: InMemoryAuditLog;
  let dep: {
    inscricoes: InMemoryInscricaoRepository;
    auditoria: InMemoryAuditLog;
    clock: FixedClock;
  };

  beforeEach(async () => {
    inscricoes = new InMemoryInscricaoRepository();
    auditoria = new InMemoryAuditLog();
    dep = { inscricoes, auditoria, clock: new FixedClock(AGORA) };
    await inscricoes.salvar(Inscricao.criar(dadosAdulto()));
  });

  it('aprova uma pendente registrando o admin, a data e a auditoria', async () => {
    await new AprovarInscricao(dep).executar({ id: 'insc-1', admin: 'admin-1' });

    const salva = await inscricoes.porId('insc-1');
    expect(salva?.status.valor).toBe('aprovada');
    expect(salva?.alteradaPor).toBe('admin-1');
    expect(salva?.alteradaEm).toEqual(AGORA);
    expect(auditoria.registros).toEqual([
      { acao: 'aprovar', inscricaoId: 'insc-1', admin: 'admin-1', em: AGORA },
    ]);
  });

  it('recusa com motivo, que fica guardado', async () => {
    await new RecusarInscricao(dep).executar({
      id: 'insc-1',
      motivo: 'Foto sem rosto',
      admin: 'admin-1',
    });

    const salva = await inscricoes.porId('insc-1');
    expect(salva?.status.valor).toBe('recusada');
    expect(salva?.motivoRecusa).toBe('Foto sem rosto');
    expect(auditoria.registros.map((r) => r.acao)).toEqual(['recusar']);
  });

  it('recusar sem motivo → erro e nada é salvo nem auditado', async () => {
    await expect(
      new RecusarInscricao(dep).executar({ id: 'insc-1', motivo: '  ', admin: 'admin-1' }),
    ).rejects.toBeInstanceOf(MotivoRecusaObrigatorio);
    expect((await inscricoes.porId('insc-1'))?.status.valor).toBe('pendente');
    expect(auditoria.registros).toEqual([]);
  });

  it('inscrição inexistente → InscricaoNaoEncontrada', async () => {
    await expect(
      new AprovarInscricao(dep).executar({ id: 'x', admin: 'admin-1' }),
    ).rejects.toBeInstanceOf(InscricaoNaoEncontrada);
    await expect(
      new RecusarInscricao(dep).executar({ id: 'x', motivo: 'm', admin: 'admin-1' }),
    ).rejects.toBeInstanceOf(InscricaoNaoEncontrada);
  });
});
