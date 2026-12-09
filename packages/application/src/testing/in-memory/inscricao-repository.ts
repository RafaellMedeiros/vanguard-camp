import type { FiltroInscricoes, InscricaoRepository } from '../../ports';
import type { DataNascimento, Inscricao, Telefone } from '@vanguard-camp/domain';

const semAcento = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export class InMemoryInscricaoRepository implements InscricaoRepository {
  private readonly porIdMap = new Map<string, Inscricao>();

  async salvar(inscricao: Inscricao): Promise<void> {
    this.porIdMap.set(inscricao.id, inscricao);
  }

  async porId(id: string): Promise<Inscricao | undefined> {
    return this.porIdMap.get(id);
  }

  async buscarAtivaPor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
    excetoId?: string,
  ): Promise<Inscricao | undefined> {
    return this.todas().find(
      (i) =>
        i.id !== excetoId &&
        i.estaAtiva() &&
        this.mesmaPessoa(i, campeonatoId, telefone, nascimento),
    );
  }

  async maisRecentePor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
  ): Promise<Inscricao | undefined> {
    return this.maisRecentesPrimeiro(
      this.todas().filter((i) => this.mesmaPessoa(i, campeonatoId, telefone, nascimento)),
    )[0];
  }

  async listar(campeonatoId: string, filtro: FiltroInscricoes = {}): Promise<Inscricao[]> {
    const busca = filtro.busca === undefined ? undefined : semAcento(filtro.busca.trim());
    return this.maisRecentesPrimeiro(
      this.todas().filter(
        (i) =>
          i.campeonatoId === campeonatoId &&
          (filtro.status === undefined || i.status.valor === filtro.status) &&
          (!busca || semAcento(i.nome.valor).includes(busca)),
      ),
    );
  }

  async remover(id: string): Promise<void> {
    this.porIdMap.delete(id);
  }

  private todas(): Inscricao[] {
    return [...this.porIdMap.values()];
  }

  private mesmaPessoa(
    i: Inscricao,
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
  ): boolean {
    return (
      i.campeonatoId === campeonatoId &&
      i.telefone.igual(telefone) &&
      i.nascimento.iso === nascimento.iso
    );
  }

  private maisRecentesPrimeiro(lista: Inscricao[]): Inscricao[] {
    return lista.sort((a, b) => b.criadaEm.getTime() - a.criadaEm.getTime());
  }
}
