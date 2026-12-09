import { describe, expect, it } from 'vitest';
import { Peso } from './peso';
import { PesoInvalido } from './erros';

describe('Peso', () => {
  it.each([70, 70.3, 0.5, 123.4])('aceita %s kg', (v) => expect(Peso.criar(v).kg).toBe(v));
  it.each([0, -1, 70.25, 70.123, NaN, Infinity])('rejeita %s', (v) => {
    expect(() => Peso.criar(v)).toThrow(PesoInvalido);
  });
  it('compara por valor', () => {
    expect(Peso.criar(70.3).igual(Peso.criar(70.3))).toBe(true);
  });
});
