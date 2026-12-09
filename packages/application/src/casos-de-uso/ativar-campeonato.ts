import { CampeonatoNaoEncontrado } from '../erros';
import type { CampeonatoRepository } from '../ports';

/** Torna o campeonato o ativo; o repositório garante que o anterior é desativado. */
export class AtivarCampeonato {
  constructor(private readonly dep: { campeonatos: CampeonatoRepository }) {}

  async executar({ id }: { id: string }): Promise<void> {
    const campeonato = await this.dep.campeonatos.porId(id);
    if (!campeonato) throw new CampeonatoNaoEncontrado();
    await this.dep.campeonatos.salvar(campeonato.comAtivo(true));
  }
}
