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
    super(
      `Peso inválido: informe um valor maior que zero, com no máximo uma casa decimal (recebido: ${valor})`,
    );
  }
}

export class NomeInvalido extends ErroDeDominio {
  constructor() {
    super('Nome inválido: não pode ser vazio');
  }
}

export class EmailInvalido extends ErroDeDominio {
  constructor(entrada: string) {
    super(`E-mail inválido: "${entrada}"`);
  }
}

export class AcademiaInvalida extends ErroDeDominio {
  constructor() {
    super('Academia inválida: informe "Vanguard" ou o nome da academia');
  }
}

export class ParentescoInvalido extends ErroDeDominio {
  constructor(motivo: string) {
    super(`Parentesco inválido: ${motivo}`);
  }
}

export class ConsentimentoInvalido extends ErroDeDominio {
  constructor(motivo: string) {
    super(`Consentimento inválido: ${motivo}`);
  }
}

export class CampeonatoInvalido extends ErroDeDominio {
  constructor(motivo: string) {
    super(`Campeonato inválido: ${motivo}`);
  }
}

export class ResponsavelObrigatorio extends ErroDeDominio {
  constructor() {
    super('Responsável obrigatório: o atleta é menor de 18 anos na data do evento');
  }
}

export class FotoInvalida extends ErroDeDominio {
  constructor() {
    super('Foto inválida: a referência da foto não pode ser vazia');
  }
}

export class MotivoRecusaObrigatorio extends ErroDeDominio {
  constructor() {
    super('Motivo da recusa obrigatório');
  }
}
