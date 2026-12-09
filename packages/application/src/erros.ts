import { ErroDeDominio } from '@vanguard-camp/domain';

export class SemCampeonatoAtivo extends ErroDeDominio {
  constructor() {
    super('Nenhum campeonato com inscrições abertas');
  }
}

export class InscricoesEncerradas extends ErroDeDominio {
  constructor(readonly contatoOrganizacao: string) {
    super('Inscrições encerradas');
  }
}

export class ImagemInvalida extends ErroDeDominio {
  constructor(motivo: string) {
    super(`Foto inválida: ${motivo}`);
  }
}

export class TermoNaoAceito extends ErroDeDominio {
  constructor() {
    super('É necessário aceitar o termo de uso de dados para se inscrever');
  }
}

/** Já existe inscrição pendente/aprovada com o mesmo telefone + nascimento neste campeonato. */
export class InscricaoDuplicada extends ErroDeDominio {
  constructor(readonly contatoOrganizacao: string) {
    super('Já existe uma inscrição com esses dados: consulte o status ou fale com a organização');
  }
}

export class LimiteDeConsultasExcedido extends ErroDeDominio {
  constructor() {
    super('Muitas consultas em pouco tempo: aguarde um minuto e tente novamente');
  }
}
