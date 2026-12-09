import { DataNascimento, ErroDeDominio, Telefone } from '@vanguard-camp/domain';
import { LimiteDeConsultasExcedido, SemCampeonatoAtivo } from '../erros';
import type { CampeonatoRepository, FotoStorage, InscricaoRepository, RateLimiter } from '../ports';

export interface PedidoConsulta {
  telefone: string;
  /** `AAAA-MM-DD`. */
  nascimento: string;
  /** Chave do limite de tentativas (IP de quem consulta). */
  ip: string;
}

/** Único dado que a consulta pública pode devolver: nada de telefone, nascimento, peso, e-mail ou responsável. */
export type ResultadoConsulta =
  | {
      encontrada: true;
      nome: string;
      fotoUrl: string;
      faixa: string;
      status: string;
      motivoRecusa?: string;
    }
  | { encontrada: false; contatoOrganizacao: string };

export interface DependenciasConsultarInscricao {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  limiter: RateLimiter;
}

export class ConsultarInscricao {
  constructor(private readonly dep: DependenciasConsultarInscricao) {}

  async executar(pedido: PedidoConsulta): Promise<ResultadoConsulta> {
    const { campeonatos, inscricoes, fotos, limiter } = this.dep;
    // Toda tentativa conta, inclusive as malformadas: o limite vem antes de qualquer consulta.
    if (!(await limiter.tentar(pedido.ip))) throw new LimiteDeConsultasExcedido();

    const campeonato = await campeonatos.obterAtivo();
    if (!campeonato) throw new SemCampeonatoAtivo();
    const naoEncontrada: ResultadoConsulta = {
      encontrada: false,
      contatoOrganizacao: campeonato.contatoOrganizacao,
    };

    let telefone: Telefone;
    let nascimento: DataNascimento;
    try {
      telefone = Telefone.criar(pedido.telefone);
      nascimento = DataNascimento.criar(pedido.nascimento);
    } catch (erro) {
      // Dados malformados não revelam qual campo está errado: mesma resposta genérica.
      if (erro instanceof ErroDeDominio) return naoEncontrada;
      throw erro;
    }

    const inscricao = await inscricoes.maisRecentePor(campeonato.id, telefone, nascimento);
    if (!inscricao) return naoEncontrada;

    return {
      encontrada: true,
      nome: inscricao.nome.valor,
      fotoUrl: await fotos.urlAssinada(inscricao.foto),
      faixa: inscricao.faixa.valor,
      status: inscricao.status.valor,
      ...(inscricao.motivoRecusa !== undefined ? { motivoRecusa: inscricao.motivoRecusa } : {}),
    };
  }
}
