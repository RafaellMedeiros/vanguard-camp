import { describe, expect, it } from 'vitest';
import { FAIXAS, Faixa, Sexo, StatusInscricao, STATUS_INSCRICAO } from './listas-fechadas';
import { ValorForaDaLista } from './erros';

describe('Sexo', () => {
  it.each(['masculino', 'feminino'])('aceita %s', (v) => expect(Sexo.criar(v).valor).toBe(v));
  it.each(['', 'M', 'outro', 'Masculino'])('rejeita %j', (v) => {
    expect(() => Sexo.criar(v)).toThrow(ValorForaDaLista);
  });
});

describe('Faixa', () => {
  it('tem as faixas infantis e adultas, nessa ordem', () => {
    expect(FAIXAS).toEqual([
      'branca',
      'cinza',
      'amarela',
      'laranja',
      'verde',
      'azul',
      'roxa',
      'marrom',
      'preta',
    ]);
  });
  it.each(FAIXAS)('aceita %s', (v) => expect(Faixa.criar(v).valor).toBe(v));
  it.each(['', 'vermelha', 'Preta', 'coral'])('rejeita %j', (v) => {
    expect(() => Faixa.criar(v)).toThrow(ValorForaDaLista);
  });
});

describe('StatusInscricao', () => {
  it('tem pendente, aprovada e recusada', () => {
    expect(STATUS_INSCRICAO).toEqual(['pendente', 'aprovada', 'recusada']);
  });
  it.each(STATUS_INSCRICAO)('aceita %s', (v) => expect(StatusInscricao.criar(v).valor).toBe(v));
  it('rejeita valor fora da lista', () => {
    expect(() => StatusInscricao.criar('cancelada')).toThrow(ValorForaDaLista);
  });
  it('estaAtiva só para pendente e aprovada', () => {
    expect(StatusInscricao.criar('pendente').estaAtiva()).toBe(true);
    expect(StatusInscricao.criar('aprovada').estaAtiva()).toBe(true);
    expect(StatusInscricao.criar('recusada').estaAtiva()).toBe(false);
  });
});
