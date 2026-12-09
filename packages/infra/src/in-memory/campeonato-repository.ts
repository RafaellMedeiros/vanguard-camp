import type { CampeonatoRepository } from '@vanguard-camp/application';
import type { Campeonato } from '@vanguard-camp/domain';

export class InMemoryCampeonatoRepository implements CampeonatoRepository {
  private readonly porIdMap = new Map<string, Campeonato>();

  async salvar(campeonato: Campeonato): Promise<void> {
    if (campeonato.ativo) {
      for (const [id, outro] of this.porIdMap) {
        if (id !== campeonato.id && outro.ativo) this.porIdMap.set(id, outro.comAtivo(false));
      }
    }
    this.porIdMap.set(campeonato.id, campeonato);
  }

  async porId(id: string): Promise<Campeonato | undefined> {
    return this.porIdMap.get(id);
  }

  async obterAtivo(): Promise<Campeonato | undefined> {
    return [...this.porIdMap.values()].find((c) => c.ativo);
  }

  async listar(): Promise<Campeonato[]> {
    return [...this.porIdMap.values()].sort((a, b) => b.dataEvento.comparar(a.dataEvento));
  }
}
