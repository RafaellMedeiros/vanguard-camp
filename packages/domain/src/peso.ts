import { PesoInvalido } from './erros';

/** Peso declarado em kg: maior que zero, no máximo uma casa decimal. */
export class Peso {
  private constructor(readonly kg: number) {}

  static criar(kg: number): Peso {
    const umaCasa = Math.round(kg * 10) / 10 === kg;
    if (!Number.isFinite(kg) || kg <= 0 || !umaCasa) throw new PesoInvalido(kg);
    return new Peso(kg);
  }

  igual(outro: Peso): boolean {
    return this.kg === outro.kg;
  }
}
