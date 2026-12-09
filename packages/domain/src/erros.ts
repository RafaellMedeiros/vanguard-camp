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
