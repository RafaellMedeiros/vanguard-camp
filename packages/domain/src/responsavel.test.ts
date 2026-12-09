import { describe, expect, it } from 'vitest';
import { Consentimento, Responsavel } from './responsavel';
import { ConsentimentoInvalido, NomeInvalido, ParentescoInvalido, TelefoneInvalido } from './erros';

const base = { nome: 'Ana Souza', telefone: '(11) 98765-4321' };

describe('Responsavel', () => {
  it('cria com parentesco pai ou mae', () => {
    const r = Responsavel.criar({ ...base, parentesco: 'mae' });
    expect(r.nome.valor).toBe('Ana Souza');
    expect(r.telefone.valor).toBe('11987654321');
    expect(r.parentesco).toEqual({ tipo: 'mae' });
    expect(Responsavel.criar({ ...base, parentesco: 'pai' }).parentesco).toEqual({ tipo: 'pai' });
  });
  it('"outro" exige descrição não vazia', () => {
    expect(
      Responsavel.criar({ ...base, parentesco: 'outro', descricaoParentesco: ' tia ' }).parentesco,
    ).toEqual({
      tipo: 'outro',
      descricao: 'tia',
    });
    expect(() => Responsavel.criar({ ...base, parentesco: 'outro' })).toThrow(ParentescoInvalido);
    expect(() =>
      Responsavel.criar({ ...base, parentesco: 'outro', descricaoParentesco: '  ' }),
    ).toThrow(ParentescoInvalido);
  });
  it('rejeita parentesco fora da lista', () => {
    expect(() => Responsavel.criar({ ...base, parentesco: 'primo' })).toThrow(ParentescoInvalido);
  });
  it('valida nome e telefone', () => {
    expect(() => Responsavel.criar({ ...base, nome: ' ', parentesco: 'pai' })).toThrow(
      NomeInvalido,
    );
    expect(() => Responsavel.criar({ ...base, telefone: '123', parentesco: 'pai' })).toThrow(
      TelefoneInvalido,
    );
  });
});

describe('Consentimento', () => {
  const quando = new Date('2026-12-09T12:00:00Z');
  it('guarda data/hora, versão e se foi aceito pelo responsável', () => {
    const c = Consentimento.criar({ aceitoEm: quando, versao: 'v1', aceitoPeloResponsavel: true });
    expect(c.aceitoEm).toEqual(quando);
    expect(c.versao).toBe('v1');
    expect(c.aceitoPeloResponsavel).toBe(true);
  });
  it('rejeita versão vazia e data inválida', () => {
    expect(() =>
      Consentimento.criar({ aceitoEm: quando, versao: ' ', aceitoPeloResponsavel: false }),
    ).toThrow(ConsentimentoInvalido);
    expect(() =>
      Consentimento.criar({ aceitoEm: new Date('x'), versao: 'v1', aceitoPeloResponsavel: false }),
    ).toThrow(ConsentimentoInvalido);
  });
});
