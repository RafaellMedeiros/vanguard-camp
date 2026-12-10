import {
  CampeonatoNaoEncontrado,
  ImagemInvalida,
  InscricaoConflitante,
  InscricaoDuplicada,
  InscricaoNaoEncontrada,
  InscricoesEncerradas,
  LimiteDeConsultasExcedido,
  SemCampeonatoAtivo,
  TermoNaoAceito,
  TermoSemNovaVersao,
} from '@vanguard-camp/application';
import {
  AcademiaInvalida,
  CampeonatoInvalido,
  ConsentimentoInvalido,
  DataInvalida,
  EmailInvalido,
  ErroDeDominio,
  FotoInvalida,
  MotivoRecusaObrigatorio,
  NomeInvalido,
  ParentescoInvalido,
  PesoInvalido,
  ResponsavelObrigatorio,
  TelefoneInvalido,
  ValorForaDaLista,
} from '@vanguard-camp/domain';

export interface ErroMapeado {
  codigo: string;
  mensagem: string;
  contatoOrganizacao?: string;
}

function ehErro(erro: unknown, nome: string): erro is Error {
  return erro instanceof Error && erro.name === nome;
}

function extrairContato(erro: unknown): string | undefined {
  if (
    typeof erro === 'object' &&
    erro !== null &&
    'contatoOrganizacao' in erro &&
    typeof (erro as { contatoOrganizacao?: unknown }).contatoOrganizacao === 'string'
  ) {
    return (erro as { contatoOrganizacao: string }).contatoOrganizacao;
  }
  return undefined;
}

export function mapearErroParaMensagem(erro: unknown): ErroMapeado {
  if (erro instanceof InscricoesEncerradas || ehErro(erro, 'InscricoesEncerradas')) {
    const contato = extrairContato(erro);
    return {
      codigo: 'InscricoesEncerradas',
      mensagem: 'As inscrições para este campeonato já foram encerradas.',
      ...(contato ? { contatoOrganizacao: contato } : {}),
    };
  }
  if (erro instanceof InscricaoDuplicada || ehErro(erro, 'InscricaoDuplicada')) {
    const contato = extrairContato(erro);
    return {
      codigo: 'InscricaoDuplicada',
      mensagem:
        'Já existe uma inscrição ativa com este telefone e data de nascimento. Consulte o status ou fale com a organização.',
      ...(contato ? { contatoOrganizacao: contato } : {}),
    };
  }
  if (erro instanceof SemCampeonatoAtivo || ehErro(erro, 'SemCampeonatoAtivo')) {
    return {
      codigo: 'SemCampeonatoAtivo',
      mensagem: 'Não há nenhum campeonato com inscrições abertas no momento.',
    };
  }
  if (
    erro instanceof ImagemInvalida ||
    erro instanceof FotoInvalida ||
    ehErro(erro, 'ImagemInvalida') ||
    ehErro(erro, 'FotoInvalida')
  ) {
    return {
      codigo: erro.name,
      mensagem: erro.message,
    };
  }
  if (erro instanceof TermoNaoAceito || ehErro(erro, 'TermoNaoAceito')) {
    return {
      codigo: 'TermoNaoAceito',
      mensagem: 'É necessário aceitar o termo de uso de dados (LGPD) para enviar a inscrição.',
    };
  }
  if (erro instanceof LimiteDeConsultasExcedido || ehErro(erro, 'LimiteDeConsultasExcedido')) {
    return {
      codigo: 'LimiteDeConsultasExcedido',
      mensagem: 'Muitas consultas em pouco tempo. Aguarde um minuto e tente novamente.',
    };
  }
  if (erro instanceof InscricaoNaoEncontrada || ehErro(erro, 'InscricaoNaoEncontrada')) {
    return {
      codigo: 'InscricaoNaoEncontrada',
      mensagem: 'Inscrição não encontrada.',
    };
  }
  if (erro instanceof InscricaoConflitante || ehErro(erro, 'InscricaoConflitante')) {
    return {
      codigo: 'InscricaoConflitante',
      mensagem:
        'Não foi possível concluir: já existe outra inscrição ativa com o mesmo telefone e data de nascimento neste campeonato.',
    };
  }
  if (erro instanceof CampeonatoNaoEncontrado || ehErro(erro, 'CampeonatoNaoEncontrado')) {
    return {
      codigo: 'CampeonatoNaoEncontrado',
      mensagem: 'Campeonato não encontrado.',
    };
  }
  if (erro instanceof TermoSemNovaVersao || ehErro(erro, 'TermoSemNovaVersao')) {
    return {
      codigo: 'TermoSemNovaVersao',
      mensagem: 'Ao alterar o texto do termo LGPD, informe também uma nova versão.',
    };
  }
  if (erro instanceof ResponsavelObrigatorio || ehErro(erro, 'ResponsavelObrigatorio')) {
    return {
      codigo: 'ResponsavelObrigatorio',
      mensagem:
        'Atleta menor de 18 anos na data do evento precisa dos dados do responsável legal.',
    };
  }
  if (erro instanceof TelefoneInvalido || ehErro(erro, 'TelefoneInvalido')) {
    return {
      codigo: 'TelefoneInvalido',
      mensagem: 'Informe um número de celular válido com DDD (ex.: (11) 99999-9999).',
    };
  }
  if (erro instanceof DataInvalida || ehErro(erro, 'DataInvalida')) {
    return {
      codigo: 'DataInvalida',
      mensagem: 'Informe uma data válida no formato DD/MM/AAAA.',
    };
  }
  if (erro instanceof PesoInvalido || ehErro(erro, 'PesoInvalido')) {
    return {
      codigo: 'PesoInvalido',
      mensagem: 'Informe um peso válido maior que zero, com no máximo uma casa decimal.',
    };
  }
  if (erro instanceof NomeInvalido || ehErro(erro, 'NomeInvalido')) {
    return {
      codigo: 'NomeInvalido',
      mensagem: 'Informe o nome completo.',
    };
  }
  if (erro instanceof EmailInvalido || ehErro(erro, 'EmailInvalido')) {
    return {
      codigo: 'EmailInvalido',
      mensagem: 'Informe um endereço de e-mail válido ou deixe o campo em branco.',
    };
  }
  if (erro instanceof AcademiaInvalida || ehErro(erro, 'AcademiaInvalida')) {
    return {
      codigo: 'AcademiaInvalida',
      mensagem: 'Informe "Vanguard" ou o nome da sua academia/equipe.',
    };
  }
  if (erro instanceof ParentescoInvalido || ehErro(erro, 'ParentescoInvalido')) {
    return {
      codigo: 'ParentescoInvalido',
      mensagem: 'Selecione o parentesco do responsável (e descreva se escolher "Outro").',
    };
  }
  if (erro instanceof MotivoRecusaObrigatorio || ehErro(erro, 'MotivoRecusaObrigatorio')) {
    return {
      codigo: 'MotivoRecusaObrigatorio',
      mensagem: 'Informe o motivo da recusa para que o atleta saiba o que corrigir.',
    };
  }
  if (
    erro instanceof ValorForaDaLista ||
    erro instanceof ConsentimentoInvalido ||
    erro instanceof CampeonatoInvalido ||
    erro instanceof ErroDeDominio ||
    ehErro(erro, 'ValorForaDaLista') ||
    ehErro(erro, 'ConsentimentoInvalido') ||
    ehErro(erro, 'CampeonatoInvalido')
  ) {
    return {
      codigo: erro.name,
      mensagem: erro.message,
    };
  }
  return {
    codigo: 'ErroInesperado',
    mensagem: 'Ocorreu um erro inesperado ao processar sua solicitação. Tente novamente.',
  };
}
