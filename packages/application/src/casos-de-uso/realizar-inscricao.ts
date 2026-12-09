import {
  Academia,
  DataNascimento,
  Email,
  Faixa,
  Inscricao,
  NomeCompleto,
  Peso,
  Responsavel,
  Sexo,
  Telefone,
} from '@vanguard-camp/domain';
import {
  ImagemInvalida,
  InscricaoDuplicada,
  InscricoesEncerradas,
  SemCampeonatoAtivo,
  TermoNaoAceito,
} from '../erros';
import type {
  CampeonatoRepository,
  Clock,
  FotoStorage,
  IdGenerator,
  ImagemEnviada,
  InscricaoRepository,
} from '../ports';

export const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'] as const;

export interface PedidoInscricao {
  nome: string;
  telefone: string;
  /** `AAAA-MM-DD`. */
  nascimento: string;
  sexo: string;
  faixa: string;
  peso: number;
  academia: string;
  email?: string;
  responsavel?: {
    nome: string;
    telefone: string;
    parentesco: string;
    descricaoParentesco?: string;
  };
  aceiteTermo: boolean;
  foto: ImagemEnviada;
}

export interface ResultadoInscricao {
  inscricaoId: string;
  status: 'pendente';
}

export interface DependenciasRealizarInscricao {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  clock: Clock;
  ids: IdGenerator;
}

function validarImagem(imagem: ImagemEnviada): void {
  if (!(TIPOS_FOTO as readonly string[]).includes(imagem.tipo))
    throw new ImagemInvalida('use jpg, png ou webp');
  if (imagem.bytes.byteLength === 0) throw new ImagemInvalida('arquivo vazio');
  if (imagem.bytes.byteLength > TAMANHO_MAXIMO_FOTO) throw new ImagemInvalida('máximo de 5 MB');
}

export class RealizarInscricao {
  constructor(private readonly dep: DependenciasRealizarInscricao) {}

  async executar(pedido: PedidoInscricao): Promise<ResultadoInscricao> {
    const { campeonatos, inscricoes, fotos, clock, ids } = this.dep;
    const campeonato = await campeonatos.obterAtivo();
    if (!campeonato) throw new SemCampeonatoAtivo();
    const agora = clock.agora();
    if (!campeonato.inscricoesAbertas(agora))
      throw new InscricoesEncerradas(campeonato.contatoOrganizacao);
    if (!pedido.aceiteTermo) throw new TermoNaoAceito();
    validarImagem(pedido.foto);

    // Valida todos os dados de domínio antes de gravar qualquer coisa.
    const dados = {
      nome: NomeCompleto.criar(pedido.nome),
      telefone: Telefone.criar(pedido.telefone),
      nascimento: DataNascimento.criar(pedido.nascimento),
      sexo: Sexo.criar(pedido.sexo),
      faixa: Faixa.criar(pedido.faixa),
      peso: Peso.criar(pedido.peso),
      academia: Academia.criar(pedido.academia),
    };
    const email = Email.opcional(pedido.email);
    const responsavel = pedido.responsavel ? Responsavel.criar(pedido.responsavel) : undefined;

    const duplicada = await inscricoes.buscarAtivaPor(
      campeonato.id,
      dados.telefone,
      dados.nascimento,
    );
    if (duplicada) throw new InscricaoDuplicada(campeonato.contatoOrganizacao);

    const id = ids.novo();
    const foto = await fotos.salvar(campeonato.id, id, pedido.foto);
    try {
      const inscricao = Inscricao.criar({
        ...dados,
        ...(email ? { email } : {}),
        ...(responsavel ? { responsavel } : {}),
        id,
        campeonato,
        foto,
        aceiteEm: agora,
        criadaEm: agora,
      });
      await inscricoes.salvar(inscricao);
    } catch (erro) {
      await fotos.remover(foto);
      throw erro;
    }
    return { inscricaoId: id, status: 'pendente' };
  }
}
