import { describe, expect, it } from 'vitest';
import { Academia, Email, NomeCompleto } from './texto';
import { AcademiaInvalida, EmailInvalido, NomeInvalido } from './erros';

describe('NomeCompleto', () => {
  it('apara e colapsa espaços', () => {
    expect(NomeCompleto.criar('  Maria   da Silva ').valor).toBe('Maria da Silva');
  });
  it.each(['', '   '])('rejeita vazio %j', (v) => {
    expect(() => NomeCompleto.criar(v)).toThrow(NomeInvalido);
  });
});

describe('Email', () => {
  it('aceita e-mail válido, normalizando caixa e espaços', () => {
    expect(Email.criar(' Atleta@Exemplo.com.br ').valor).toBe('atleta@exemplo.com.br');
  });
  it.each(['sem-arroba', 'a@b', '@x.com', 'a b@x.com', 'a@@x.com'])('rejeita %j', (v) => {
    expect(() => Email.criar(v)).toThrow(EmailInvalido);
  });
  it('opcional: ausente ou em branco vira undefined', () => {
    expect(Email.opcional(undefined)).toBeUndefined();
    expect(Email.opcional('  ')).toBeUndefined();
  });
  it('opcional: informado e inválido é rejeitado', () => {
    expect(() => Email.opcional('xx')).toThrow(EmailInvalido);
    expect(Email.opcional('a@b.com')?.valor).toBe('a@b.com');
  });
});

describe('Academia', () => {
  it('Vanguard é a opção pronta', () => {
    expect(Academia.vanguard().nome).toBe('Vanguard');
    expect(Academia.vanguard().ehVanguard()).toBe(true);
  });
  it('outra academia: texto livre não vazio', () => {
    const a = Academia.criar('  Gracie Barra  ');
    expect(a.nome).toBe('Gracie Barra');
    expect(a.ehVanguard()).toBe(false);
  });
  it('"vanguard" digitado em qualquer caixa é a Vanguard', () => {
    expect(Academia.criar('vanguard').ehVanguard()).toBe(true);
    expect(Academia.criar('VANGUARD').nome).toBe('Vanguard');
  });
  it('rejeita vazio', () => {
    expect(() => Academia.criar('  ')).toThrow(AcademiaInvalida);
  });
});
