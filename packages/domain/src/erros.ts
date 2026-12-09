export abstract class ErroDeDominio extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = new.target.name;
  }
}

export class TelefoneInvalido extends ErroDeDominio {
  constructor(entrada: string) {
    super(`Telefone inválido: informe um celular com DDD (recebido: "${entrada}")`);
  }
}

export class DataInvalida extends ErroDeDominio {
  constructor(motivo: string) {
    super(`Data inválida: ${motivo}`);
  }
}

export class ValorForaDaLista extends ErroDeDominio {
  constructor(campo: string, valor: string, validos: readonly string[]) {
    super(`${campo} inválido: "${valor}" (válidos: ${validos.join(', ')})`);
  }
}

export class PesoInvalido extends ErroDeDominio {
  constructor(valor: number) {
    super(`Peso inválido: informe um valor maior que zero, com no máximo uma casa decimal (recebido: ${valor})`);
  }
}
