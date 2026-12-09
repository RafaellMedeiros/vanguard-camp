import { ConsentimentoInvalido, ParentescoInvalido } from './erros';
import { NomeCompleto } from './texto';
import { Telefone } from './telefone';

export type Parentesco = { tipo: 'pai' } | { tipo: 'mae' } | { tipo: 'outro'; descricao: string };

export interface DadosResponsavel {
  nome: string;
  telefone: string;
  parentesco: string;
  descricaoParentesco?: string;
}

export class Responsavel {
  private constructor(
    readonly nome: NomeCompleto,
    readonly telefone: Telefone,
    readonly parentesco: Parentesco,
  ) {}

  static criar(dados: DadosResponsavel): Responsavel {
    const nome = NomeCompleto.criar(dados.nome);
    const telefone = Telefone.criar(dados.telefone);
    return new Responsavel(nome, telefone, Responsavel.parentescoDe(dados));
  }

  private static parentescoDe(dados: DadosResponsavel): Parentesco {
    switch (dados.parentesco) {
      case 'pai':
        return { tipo: 'pai' };
      case 'mae':
        return { tipo: 'mae' };
      case 'outro': {
        const descricao = (dados.descricaoParentesco ?? '').trim();
        if (descricao === '') throw new ParentescoInvalido('"outro" exige uma descrição');
        return { tipo: 'outro', descricao };
      }
      default:
        throw new ParentescoInvalido(`"${dados.parentesco}" (válidos: pai, mae, outro)`);
    }
  }
}

export interface DadosConsentimento {
  aceitoEm: Date;
  versao: string;
  aceitoPeloResponsavel: boolean;
}

/** Aceite do termo de uso de dados (LGPD): quando, qual versão e por quem. */
export class Consentimento {
  private constructor(
    readonly aceitoEm: Date,
    readonly versao: string,
    readonly aceitoPeloResponsavel: boolean,
  ) {}

  static criar(dados: DadosConsentimento): Consentimento {
    const versao = dados.versao.trim();
    if (versao === '') throw new ConsentimentoInvalido('versão do termo é obrigatória');
    if (Number.isNaN(dados.aceitoEm.getTime()))
      throw new ConsentimentoInvalido('data/hora do aceite inválida');
    return new Consentimento(new Date(dados.aceitoEm), versao, dados.aceitoPeloResponsavel);
  }
}
