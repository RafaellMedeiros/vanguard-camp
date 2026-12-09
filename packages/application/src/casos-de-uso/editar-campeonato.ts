import { Campeonato, type TermoConsentimento } from '@vanguard-camp/domain';
import { CampeonatoNaoEncontrado, TermoSemNovaVersao } from '../erros';
import type { CampeonatoRepository } from '../ports';

export interface AlteracoesCampeonato {
  nome?: string;
  /** `AAAA-MM-DD`. */
  dataEvento?: string;
  prazoInscricao?: Date;
  contatoOrganizacao?: string;
  termo?: TermoConsentimento;
}

export class EditarCampeonato {
  constructor(private readonly dep: { campeonatos: CampeonatoRepository }) {}

  async executar({
    id,
    alteracoes,
  }: {
    id: string;
    alteracoes: AlteracoesCampeonato;
  }): Promise<void> {
    const { campeonatos } = this.dep;
    const atual = await campeonatos.porId(id);
    if (!atual) throw new CampeonatoNaoEncontrado();

    const termo = alteracoes.termo ?? atual.termo;
    if (termo.texto.trim() !== atual.termo.texto && termo.versao.trim() === atual.termo.versao) {
      throw new TermoSemNovaVersao();
    }

    const editado = Campeonato.criar({
      id,
      nome: alteracoes.nome ?? atual.nome,
      dataEvento: alteracoes.dataEvento ?? atual.dataEvento.iso,
      prazoInscricao: alteracoes.prazoInscricao ?? atual.prazoInscricao,
      contatoOrganizacao: alteracoes.contatoOrganizacao ?? atual.contatoOrganizacao,
      termo,
      ativo: atual.ativo,
    });
    await campeonatos.salvar(editado);
  }
}
