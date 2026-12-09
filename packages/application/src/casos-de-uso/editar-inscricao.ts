import {
  Academia,
  DataNascimento,
  Email,
  Faixa,
  NomeCompleto,
  type AlteracoesInscricao,
  type Inscricao,
  Peso,
  Responsavel,
  Sexo,
  Telefone,
} from '@vanguard-camp/domain';
import { InscricaoNaoEncontrada } from '../erros';
import type {
  AuditLog,
  CampeonatoRepository,
  Clock,
  FotoStorage,
  ImagemEnviada,
  InscricaoRepository,
} from '../ports';
import { garantirUnicidade } from './garantir-unicidade';
import { validarImagem } from './validar-imagem';

/** Campos em texto/número "crus", como chegam do formulário; só os informados mudam. */
export interface AlteracoesPedido {
  nome?: string;
  telefone?: string;
  /** `AAAA-MM-DD`. */
  nascimento?: string;
  sexo?: string;
  faixa?: string;
  peso?: number;
  academia?: string;
  /** `null` (ou em branco) remove o e-mail. */
  email?: string | null;
  responsavel?: {
    nome: string;
    telefone: string;
    parentesco: string;
    descricaoParentesco?: string;
  };
}

export interface PedidoEditarInscricao {
  id: string;
  admin: string;
  alteracoes?: AlteracoesPedido;
  /** Nova foto, se for trocar. */
  foto?: ImagemEnviada;
}

export interface DependenciasEditarInscricao {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  auditoria: AuditLog;
  clock: Clock;
}

function paraDominio(a: AlteracoesPedido): AlteracoesInscricao {
  return {
    ...(a.nome !== undefined ? { nome: NomeCompleto.criar(a.nome) } : {}),
    ...(a.telefone !== undefined ? { telefone: Telefone.criar(a.telefone) } : {}),
    ...(a.nascimento !== undefined ? { nascimento: DataNascimento.criar(a.nascimento) } : {}),
    ...(a.sexo !== undefined ? { sexo: Sexo.criar(a.sexo) } : {}),
    ...(a.faixa !== undefined ? { faixa: Faixa.criar(a.faixa) } : {}),
    ...(a.peso !== undefined ? { peso: Peso.criar(a.peso) } : {}),
    ...(a.academia !== undefined ? { academia: Academia.criar(a.academia) } : {}),
    ...(a.email !== undefined ? { email: Email.opcional(a.email ?? undefined) ?? null } : {}),
    ...(a.responsavel ? { responsavel: Responsavel.criar(a.responsavel) } : {}),
  };
}

/** O admin edita qualquer campo, inclusive a foto, mesmo depois do prazo de inscrição. */
export class EditarInscricao {
  constructor(private readonly dep: DependenciasEditarInscricao) {}

  async executar({ id, admin, alteracoes = {}, foto }: PedidoEditarInscricao): Promise<void> {
    const { campeonatos, inscricoes, fotos, auditoria, clock } = this.dep;
    const atual = await inscricoes.porId(id);
    if (!atual) throw new InscricaoNaoEncontrada();
    const campeonato = await campeonatos.porId(atual.campeonatoId);
    if (!campeonato) throw new Error(`Campeonato ${atual.campeonatoId} não encontrado`);

    // Valida tudo (imagem, VOs, menoridade, duplicidade) antes de gravar qualquer coisa.
    if (foto) validarImagem(foto);
    const agora = clock.agora();
    const editada = atual.editar(paraDominio(alteracoes), {
      campeonato,
      alteradaPor: admin,
      agora,
    });
    if (editada.estaAtiva()) await garantirUnicidade(inscricoes, editada);

    let final: Inscricao = editada;
    const fotoAntiga = atual.foto;
    if (foto) {
      const nova = await fotos.salvar(atual.campeonatoId, id, foto);
      final = editada.trocarFoto(nova, admin, agora);
      try {
        await inscricoes.salvar(final);
      } catch (erro) {
        // Se a nova ocupa o mesmo caminho, ela sobrescreveu a antiga: não há o que desfazer.
        if (nova.caminho !== fotoAntiga.caminho) await fotos.remover(nova);
        throw erro;
      }
      // Caminho igual = sobrescrita: remover a "antiga" apagaria a foto recém-enviada.
      if (nova.caminho !== fotoAntiga.caminho) await fotos.remover(fotoAntiga);
    } else {
      await inscricoes.salvar(final);
    }
    await auditoria.registrar({ acao: 'editar', inscricaoId: id, admin, em: agora });
  }
}
