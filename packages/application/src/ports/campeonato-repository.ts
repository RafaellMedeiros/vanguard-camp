import type { Campeonato } from '@vanguard-camp/domain';

/**
 * Invariante: no máximo um campeonato ativo. Salvar um campeonato ativo
 * desativa os demais.
 */
export interface CampeonatoRepository {
  /** Insere ou substitui (pelo id). */
  salvar(campeonato: Campeonato): Promise<void>;
  porId(id: string): Promise<Campeonato | undefined>;
  /** O campeonato ativo, ao qual `/inscricao` e `/consulta` sempre apontam. */
  obterAtivo(): Promise<Campeonato | undefined>;
  /** Todos os campeonatos, do evento mais recente para o mais antigo. */
  listar(): Promise<Campeonato[]>;
}
