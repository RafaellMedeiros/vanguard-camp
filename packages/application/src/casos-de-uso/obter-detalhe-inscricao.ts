import type { Inscricao } from '@vanguard-camp/domain';
import { InscricaoNaoEncontrada } from '../erros';
import type { FotoStorage, InscricaoRepository } from '../ports';

export interface DetalheInscricao {
  inscricao: Inscricao;
  fotoUrl: string;
}

export interface DependenciasObterDetalheInscricao {
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
}

export class ObterDetalheInscricao {
  constructor(private readonly dep: DependenciasObterDetalheInscricao) {}

  async executar(id: string): Promise<DetalheInscricao> {
    const inscricao = await this.dep.inscricoes.porId(id);
    if (!inscricao) throw new InscricaoNaoEncontrada();
    return { inscricao, fotoUrl: await this.dep.fotos.urlAssinada(inscricao.foto) };
  }
}
