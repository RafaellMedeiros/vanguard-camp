import { AcademiaInvalida, EmailInvalido, NomeInvalido } from './erros';

const normalizar = (s: string) => s.trim().replace(/\s+/g, ' ');

export class NomeCompleto {
  private constructor(readonly valor: string) {}
  static criar(entrada: string): NomeCompleto {
    const valor = normalizar(entrada);
    if (valor === '') throw new NomeInvalido();
    return new NomeCompleto(valor);
  }
}

export class Email {
  private constructor(readonly valor: string) {}

  static criar(entrada: string): Email {
    const valor = entrada.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(valor)) throw new EmailInvalido(entrada);
    return new Email(valor);
  }

  /** Campo opcional: ausente ou em branco vira `undefined`; informado, precisa ser válido. */
  static opcional(entrada: string | undefined): Email | undefined {
    return entrada === undefined || entrada.trim() === '' ? undefined : Email.criar(entrada);
  }
}

export class Academia {
  private static readonly VANGUARD = 'Vanguard';
  private constructor(readonly nome: string) {}

  static vanguard(): Academia {
    return new Academia(Academia.VANGUARD);
  }

  static criar(entrada: string): Academia {
    const nome = normalizar(entrada);
    if (nome === '') throw new AcademiaInvalida();
    return nome.toLowerCase() === Academia.VANGUARD.toLowerCase()
      ? Academia.vanguard()
      : new Academia(nome);
  }

  ehVanguard(): boolean {
    return this.nome === Academia.VANGUARD;
  }
}
