import { ValorForaDaLista } from './erros';

function validar<T extends string>(campo: string, lista: readonly T[], valor: string): T {
  const achado = lista.find((v) => v === valor);
  if (achado === undefined) throw new ValorForaDaLista(campo, valor, lista);
  return achado;
}

export const SEXOS = ['masculino', 'feminino'] as const;
export type SexoValor = (typeof SEXOS)[number];

export class Sexo {
  private constructor(readonly valor: SexoValor) {}
  static criar(valor: string): Sexo {
    return new Sexo(validar('Sexo', SEXOS, valor));
  }
}

/** Faixas infantis (cinza, amarela, laranja, verde) e adultas, da menor para a maior. */
export const FAIXAS = [
  'branca',
  'cinza',
  'amarela',
  'laranja',
  'verde',
  'azul',
  'roxa',
  'marrom',
  'preta',
] as const;
export type FaixaValor = (typeof FAIXAS)[number];

export class Faixa {
  private constructor(readonly valor: FaixaValor) {}
  static criar(valor: string): Faixa {
    return new Faixa(validar('Faixa', FAIXAS, valor));
  }
}

export const STATUS_INSCRICAO = ['pendente', 'aprovada', 'recusada'] as const;
export type StatusInscricaoValor = (typeof STATUS_INSCRICAO)[number];

export class StatusInscricao {
  private constructor(readonly valor: StatusInscricaoValor) {}
  static criar(valor: string): StatusInscricao {
    return new StatusInscricao(validar('Status', STATUS_INSCRICAO, valor));
  }
  /** Ativa = ocupa a vaga de duplicidade (pendente ou aprovada). */
  estaAtiva(): boolean {
    return this.valor !== 'recusada';
  }
}
