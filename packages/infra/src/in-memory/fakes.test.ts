import { FotoRef } from '@vanguard-camp/domain';
import { describe, expect, it } from 'vitest';
import { FixedClock } from './fixed-clock';
import { InMemoryAuditLog } from './audit-log';
import { InMemoryFotoStorage } from './foto-storage';
import { InMemoryRateLimiter } from './rate-limiter';
import { SequentialIdGenerator } from './sequential-id-generator';

describe('FixedClock', () => {
  it('devolve sempre o instante fixado', () => {
    const c = new FixedClock(new Date('2026-12-09T15:00:00Z'));
    expect(c.agora()).toEqual(new Date('2026-12-09T15:00:00Z'));
    expect(c.agora()).toEqual(c.agora());
  });
  it('não vaza a referência interna', () => {
    const c = new FixedClock(new Date('2026-12-09T15:00:00Z'));
    c.agora().setFullYear(2000);
    expect(c.agora().getUTCFullYear()).toBe(2026);
  });
  it('avança e redefine o tempo', () => {
    const c = new FixedClock(new Date('2026-12-09T15:00:00Z'));
    c.avancar(60_000);
    expect(c.agora()).toEqual(new Date('2026-12-09T15:01:00Z'));
    c.definir(new Date('2027-01-01T00:00:00Z'));
    expect(c.agora()).toEqual(new Date('2027-01-01T00:00:00Z'));
  });
});

describe('SequentialIdGenerator', () => {
  it('gera ids sequenciais previsíveis', () => {
    const g = new SequentialIdGenerator();
    expect([g.novo(), g.novo(), g.novo()]).toEqual(['id-1', 'id-2', 'id-3']);
  });
  it('aceita prefixo', () => {
    expect(new SequentialIdGenerator('insc').novo()).toBe('insc-1');
  });
});

describe('InMemoryFotoStorage', () => {
  const imagem = { bytes: new Uint8Array([1, 2, 3]), tipo: 'image/webp' };
  it('salva e devolve a referência no caminho campeonato/inscrição', async () => {
    const s = new InMemoryFotoStorage();
    const ref = await s.salvar('camp-1', 'insc-1', imagem);
    expect(ref.caminho).toBe('camp-1/insc-1.webp');
    expect(s.existe(ref)).toBe(true);
    expect(s.enviadas).toHaveLength(1);
  });
  it('gera URL assinada falsa para foto existente', async () => {
    const s = new InMemoryFotoStorage();
    const ref = await s.salvar('camp-1', 'insc-1', imagem);
    expect(await s.urlAssinada(ref)).toBe('https://fotos.fake/camp-1/insc-1.webp?assinada=1');
  });
  it('recusa URL assinada de foto inexistente', async () => {
    const s = new InMemoryFotoStorage();
    await expect(s.urlAssinada(FotoRef.criar('x/y.webp'))).rejects.toThrow(/não encontrada/);
  });
  it('remove e registra a remoção', async () => {
    const s = new InMemoryFotoStorage();
    const ref = await s.salvar('camp-1', 'insc-1', imagem);
    await s.remover(ref);
    expect(s.existe(ref)).toBe(false);
    expect(s.removidas).toEqual([ref.caminho]);
  });
  it('remover foto inexistente não falha', async () => {
    await expect(
      new InMemoryFotoStorage().remover(FotoRef.criar('x/y.webp')),
    ).resolves.toBeUndefined();
  });
});

describe('InMemoryRateLimiter', () => {
  const novo = () => {
    const clock = new FixedClock(new Date('2026-12-09T15:00:00Z'));
    return { clock, rl: new InMemoryRateLimiter({ limite: 3, janelaMs: 60_000 }, clock) };
  };
  it('permite até o limite e bloqueia a seguinte', async () => {
    const { rl } = novo();
    expect([
      await rl.tentar('1.1.1.1'),
      await rl.tentar('1.1.1.1'),
      await rl.tentar('1.1.1.1'),
    ]).toEqual([true, true, true]);
    expect(await rl.tentar('1.1.1.1')).toBe(false);
  });
  it('conta cada IP separadamente', async () => {
    const { rl } = novo();
    for (let i = 0; i < 3; i++) await rl.tentar('1.1.1.1');
    expect(await rl.tentar('2.2.2.2')).toBe(true);
  });
  it('libera de novo depois que a janela passa', async () => {
    const { rl, clock } = novo();
    for (let i = 0; i < 3; i++) await rl.tentar('1.1.1.1');
    clock.avancar(60_000);
    expect(await rl.tentar('1.1.1.1')).toBe(true);
  });
  it('tentativa bloqueada não prolonga o bloqueio', async () => {
    const { rl, clock } = novo();
    for (let i = 0; i < 3; i++) await rl.tentar('1.1.1.1');
    clock.avancar(30_000);
    expect(await rl.tentar('1.1.1.1')).toBe(false);
    clock.avancar(30_000);
    expect(await rl.tentar('1.1.1.1')).toBe(true);
  });
});

describe('InMemoryAuditLog', () => {
  it('guarda os registros na ordem', async () => {
    const log = new InMemoryAuditLog();
    const em = new Date('2026-12-09T15:00:00Z');
    await log.registrar({ acao: 'aprovar', inscricaoId: 'i1', admin: 'a1', em });
    await log.registrar({ acao: 'excluir', inscricaoId: 'i1', admin: 'a1', em });
    expect(log.registros.map((r) => r.acao)).toEqual(['aprovar', 'excluir']);
  });
});
