import { describe, expect, it } from 'vitest';
import { DataCivil, DataNascimento } from './data-nascimento';
import { DataInvalida } from './erros';

const d = (iso: string) => DataCivil.criar(iso);

describe('DataCivil', () => {
  it('cria a partir de ISO e devolve ISO', () => {
    expect(d('2000-05-17').iso).toBe('2000-05-17');
  });
  it.each(['2000-13-01', '2001-02-29', '2000-00-10', '17/05/2000', '', '2000-5-17'])(
    'rejeita %j',
    (e) => {
      expect(() => DataCivil.criar(e)).toThrow(DataInvalida);
    },
  );
  it('aceita 29/02 em ano bissexto', () => {
    expect(d('2000-02-29').iso).toBe('2000-02-29');
  });
});

describe('DataNascimento.idadeEm', () => {
  const nasc = (iso: string) => DataNascimento.criar(iso);

  it('ainda não fez aniversário no ano', () => {
    expect(nasc('2000-05-17').idadeEm(d('2018-05-16'))).toBe(17);
  });
  it('faz aniversário no próprio dia', () => {
    expect(nasc('2000-05-17').idadeEm(d('2018-05-17'))).toBe(18);
  });
  it('depois do aniversário', () => {
    expect(nasc('2000-05-17').idadeEm(d('2018-12-31'))).toBe(18);
  });
  it('nascido em 29/02: em ano não bissexto faz aniversário em 01/03', () => {
    expect(nasc('2004-02-29').idadeEm(d('2022-02-28'))).toBe(17);
    expect(nasc('2004-02-29').idadeEm(d('2022-03-01'))).toBe(18);
  });
  it('nascido em 29/02: em ano bissexto faz aniversário em 29/02', () => {
    expect(nasc('2004-02-29').idadeEm(d('2024-02-28'))).toBe(19);
    expect(nasc('2004-02-29').idadeEm(d('2024-02-29'))).toBe(20);
  });
  it('rejeita referência anterior ao nascimento', () => {
    expect(() => nasc('2000-05-17').idadeEm(d('1999-01-01'))).toThrow(DataInvalida);
  });
  it('rejeita nascimento no futuro em relação a uma referência', () => {
    expect(() => DataNascimento.criar('2000-05-17', d('2000-05-16'))).toThrow(DataInvalida);
  });
});
