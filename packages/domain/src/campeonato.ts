import { DataCivil, type DataNascimento } from './data-nascimento';
import { CampeonatoInvalido } from './erros';

export const IDADE_MAIORIDADE = 18;

export interface TermoConsentimento {
  versao: string;
  texto: string;
}

export interface DadosCampeonato {
  id: string;
  nome: string;
  /** Data do evento, `AAAA-MM-DD`. */
  dataEvento: string;
  /** Último instante em que a inscrição pública é aceita (inclusive). */
  prazoInscricao: Date;
  contatoOrganizacao: string;
  termo: TermoConsentimento;
  ativo: boolean;
}

export class Campeonato {
  private constructor(
    readonly id: string,
    readonly nome: string,
    readonly dataEvento: DataCivil,
    readonly prazoInscricao: Date,
    readonly contatoOrganizacao: string,
    readonly termo: Readonly<TermoConsentimento>,
    readonly ativo: boolean,
  ) {}

  static criar(dados: DadosCampeonato): Campeonato {
    const nome = dados.nome.trim();
    const contato = dados.contatoOrganizacao.trim();
    const versao = dados.termo.versao.trim();
    const texto = dados.termo.texto.trim();
    if (nome === '') throw new CampeonatoInvalido('nome é obrigatório');
    if (contato === '') throw new CampeonatoInvalido('contato da organização é obrigatório');
    if (versao === '' || texto === '') throw new CampeonatoInvalido('termo exige versão e texto');
    if (Number.isNaN(dados.prazoInscricao.getTime()))
      throw new CampeonatoInvalido('prazo de inscrição inválido');
    return new Campeonato(
      dados.id,
      nome,
      DataCivil.criar(dados.dataEvento),
      new Date(dados.prazoInscricao),
      contato,
      { versao, texto },
      dados.ativo,
    );
  }

  /** Cópia com o estado de ativação alterado (o agregado é imutável). */
  comAtivo(ativo: boolean): Campeonato {
    return new Campeonato(
      this.id,
      this.nome,
      this.dataEvento,
      this.prazoInscricao,
      this.contatoOrganizacao,
      this.termo,
      ativo,
    );
  }

  inscricoesAbertas(agora: Date): boolean {
    return agora.getTime() <= this.prazoInscricao.getTime();
  }

  /** Menor = menos de 18 anos na **data do evento** (não na da inscrição). */
  ehMenorNaDataDoEvento(nascimento: DataNascimento): boolean {
    if (this.dataEvento.comparar(nascimento.data) < 0) return true;
    return nascimento.idadeEm(this.dataEvento) < IDADE_MAIORIDADE;
  }
}
