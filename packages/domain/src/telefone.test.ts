import { describe, expect, it } from 'vitest';
import { Telefone } from './telefone';
import { TelefoneInvalido } from './erros';

describe('Telefone', () => {
  it.each([
    '(11) 98765-4321',
    '11987654321',
    '11 98765 4321',
    '+55 (11) 98765-4321',
    '5511987654321',
  ])('normaliza %s para só dígitos', (entrada) => {
    expect(Telefone.criar(entrada).valor).toBe('11987654321');
  });

  it.each([
    '',
    '987654321',
    '98765-4321',
    '1198765432',
    '119876543210',
    '(11) 38765-4321',
    '(01) 98765-4321',
    'abc',
  ])('rejeita %j', (entrada) => {
    expect(() => Telefone.criar(entrada)).toThrow(TelefoneInvalido);
  });

  it('compara por valor', () => {
    expect(Telefone.criar('(11) 98765-4321').igual(Telefone.criar('11987654321'))).toBe(true);
    expect(Telefone.criar('11987654321').igual(Telefone.criar('11987654322'))).toBe(false);
  });
});
