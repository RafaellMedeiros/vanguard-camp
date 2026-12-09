import type { Inscricao } from '@vanguard-camp/domain';
import { SemCampeonatoAtivo } from '../erros';
import type { CampeonatoRepository, FiltroInscricoes, InscricaoRepository } from '../ports';

export interface PedidoListarInscricoes extends FiltroInscricoes {
  /** Padrão: o campeonato ativo. */
  campeonatoId?: string;
}

export interface DependenciasListarInscricoes {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
}

export class ListarInscricoes {
  constructor(private readonly dep: DependenciasListarInscricoes) {}

  async executar({ campeonatoId, ...filtro }: PedidoListarInscricoes = {}): Promise<Inscricao[]> {
    const id = campeonatoId ?? (await this.dep.campeonatos.obterAtivo())?.id;
    if (id === undefined) throw new SemCampeonatoAtivo();
    return this.dep.inscricoes.listar(id, filtro);
  }
}
