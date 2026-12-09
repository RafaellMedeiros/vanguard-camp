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

export class InscricaoNaoEncontrada extends ErroDeDominio {
  constructor() {
    super('Inscrição não encontrada');
  }
}

/** Reabrir ou editar uma inscrição esbarra em outra ativa com o mesmo telefone + nascimento. */
export class InscricaoConflitante extends ErroDeDominio {
  constructor(readonly inscricaoConflitanteId: string) {
    super(
      'Já existe outra inscrição ativa com o mesmo telefone e data de nascimento neste campeonato',
    );
  }
}

export class CampeonatoNaoEncontrado extends ErroDeDominio {
  constructor() {
    super('Campeonato não encontrado');
  }
}

/** O texto do termo mudou, mas a versão não: as inscrições já feitas apontariam para o texto errado. */
export class TermoSemNovaVersao extends ErroDeDominio {
  constructor() {
    super('Ao alterar o texto do termo, informe também uma nova versão');
  }
}
