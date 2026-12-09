import type {
  DataNascimento,
  Inscricao,
  StatusInscricaoValor,
  Telefone,
} from '@vanguard-camp/domain';

export interface FiltroInscricoes {
  status?: StatusInscricaoValor;
  /** Trecho do nome, sem diferenciar maiúsculas de minúsculas nem acentos. */
  busca?: string;
}

export interface InscricaoRepository {
  /** Insere ou substitui (pelo id). */
  salvar(inscricao: Inscricao): Promise<void>;
  porId(id: string): Promise<Inscricao | undefined>;
  /** Inscrição pendente/aprovada do mesmo telefone + nascimento no campeonato (duplicidade). */
  buscarAtivaPor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
    excetoId?: string,
  ): Promise<Inscricao | undefined>;
  /** Inscrição mais recente (qualquer status) do mesmo telefone + nascimento no campeonato. */
  maisRecentePor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
  ): Promise<Inscricao | undefined>;
  /** Inscrições do campeonato, da mais recente para a mais antiga. */
  listar(campeonatoId: string, filtro?: FiltroInscricoes): Promise<Inscricao[]>;
  remover(id: string): Promise<void>;
}
