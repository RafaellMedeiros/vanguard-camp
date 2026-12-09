import { describe, expect, it } from 'vitest';
import { MotivoRecusaObrigatorio } from './erros';
import { inscricaoAdulto } from './inscricao.fixtures';

const admin = 'admin-1';
const t1 = new Date('2026-12-10T10:00:00Z');
const t2 = new Date('2026-12-11T10:00:00Z');

describe('aprovar', () => {
  it('muda para aprovada e registra quem e quando', () => {
    const i = inscricaoAdulto().aprovar(admin, t1);
    expect(i.status.valor).toBe('aprovada');
    expect(i.estaAtiva()).toBe(true);
    expect(i.alteradaPor).toBe(admin);
    expect(i.alteradaEm).toEqual(t1);
    expect(i.criadaEm).toEqual(new Date('2026-12-09T15:00:00Z'));
  });
  it('não altera a instância original (imutável)', () => {
    const original = inscricaoAdulto();
    original.aprovar(admin, t1);
    expect(original.status.valor).toBe('pendente');
  });
});

describe('recusar', () => {
  it('com motivo: recusada, inativa, motivo guardado', () => {
    const i = inscricaoAdulto().recusar('  Foto ilegível ', admin, t1);
    expect(i.status.valor).toBe('recusada');
    expect(i.estaAtiva()).toBe(false);
    expect(i.motivoRecusa).toBe('Foto ilegível');
    expect(i.alteradaPor).toBe(admin);
    expect(i.alteradaEm).toEqual(t1);
  });
  it.each(['', '   '])('sem motivo (%j): erro', (motivo) => {
    expect(() => inscricaoAdulto().recusar(motivo, admin, t1)).toThrow(MotivoRecusaObrigatorio);
  });
});

describe('voltarParaPendente', () => {
  it('a partir de recusada: limpa o motivo e registra a alteração', () => {
    const i = inscricaoAdulto()
      .recusar('Foto ilegível', admin, t1)
      .voltarParaPendente('admin-2', t2);
    expect(i.status.valor).toBe('pendente');
    expect(i.motivoRecusa).toBeUndefined();
    expect(i.alteradaPor).toBe('admin-2');
    expect(i.alteradaEm).toEqual(t2);
  });
  it('a partir de aprovada', () => {
    expect(inscricaoAdulto().aprovar(admin, t1).voltarParaPendente(admin, t2).status.valor).toBe(
      'pendente',
    );
  });
});

describe('qualquer direção (correção de engano)', () => {
  it('recusada → aprovada limpa o motivo; aprovada → recusada exige motivo', () => {
    const aprovada = inscricaoAdulto().recusar('x', admin, t1).aprovar(admin, t2);
    expect(aprovada.status.valor).toBe('aprovada');
    expect(aprovada.motivoRecusa).toBeUndefined();
    expect(aprovada.recusar('engano', admin, t2).motivoRecusa).toBe('engano');
  });
});
