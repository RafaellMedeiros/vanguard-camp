import { Campeonato, type TermoConsentimento } from '@vanguard-camp/domain';
import type { CampeonatoRepository, IdGenerator } from '../ports';

/** Termo provisório, usado até a organização informar o texto revisado. */
export const TERMO_PADRAO: TermoConsentimento = {
  versao: 'provisorio-1',
  texto:
    'Termo provisório. Autorizo a Vanguard a tratar os dados pessoais informados nesta inscrição ' +
    '(nome, telefone, data de nascimento, peso, e-mail e foto) apenas para a organização do ' +
    'campeonato, conforme a Lei Geral de Proteção de Dados (LGPD). Quando o atleta for menor de ' +
    'idade na data do evento, declaro que sou o responsável legal e que dou este aceite em nome ' +
    'dele. Os dados não serão compartilhados com terceiros.',
};

export interface PedidoCriarCampeonato {
  nome: string;
  /** `AAAA-MM-DD`. */
  dataEvento: string;
  prazoInscricao: Date;
  contatoOrganizacao: string;
  /** Padrão: {@link TERMO_PADRAO}. */
  termo?: TermoConsentimento;
}

export interface DependenciasCriarCampeonato {
  campeonatos: CampeonatoRepository;
  ids: IdGenerator;
}

/** Cria o campeonato inativo: quem decide qual está no ar é `AtivarCampeonato`. */
export class CriarCampeonato {
  constructor(private readonly dep: DependenciasCriarCampeonato) {}

  async executar(pedido: PedidoCriarCampeonato): Promise<{ campeonatoId: string }> {
    const campeonato = Campeonato.criar({
      ...pedido,
      id: this.dep.ids.novo(),
      termo: pedido.termo ?? TERMO_PADRAO,
      ativo: false,
    });
    await this.dep.campeonatos.salvar(campeonato);
    return { campeonatoId: campeonato.id };
  }
}
