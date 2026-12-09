import { TelefoneInvalido } from './erros';

/** Celular brasileiro com DDD, guardado só com dígitos (11 dígitos: DDD + 9 + 8). */
export class Telefone {
  private constructor(readonly valor: string) {}

  static criar(entrada: string): Telefone {
    let digitos = entrada.replace(/\D/g, '');
    if (digitos.length === 13 && digitos.startsWith('55')) digitos = digitos.slice(2);
    if (!/^[1-9][0-9]9[0-9]{8}$/.test(digitos)) throw new TelefoneInvalido(entrada);
    return new Telefone(digitos);
  }

  igual(outro: Telefone): boolean {
    return this.valor === outro.valor;
  }
}
