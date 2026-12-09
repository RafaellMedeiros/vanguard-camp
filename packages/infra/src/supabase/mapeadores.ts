import {
  Academia,
  Campeonato,
  Consentimento,
  DataNascimento,
  Email,
  Faixa,
  FotoRef,
  Inscricao,
  NomeCompleto,
  Peso,
  Responsavel,
  Sexo,
  StatusInscricao,
  Telefone,
} from '@vanguard-camp/domain';

/** Linha da tabela `campeonatos`, como o PostgREST a devolve/aceita. */
export interface CampeonatoLinha {
  id: string;
  nome: string;
  data_evento: string;
  prazo_inscricao: string;
  contato_organizacao: string;
  termo_versao: string;
  termo_texto: string;
  ativo: boolean;
}

/** Linha da tabela `inscricoes`. */
export interface InscricaoLinha {
  id: string;
  campeonato_id: string;
  nome: string;
  telefone: string;
  nascimento: string;
  sexo: string;
  faixa: string;
  peso_kg: number;
  academia: string;
  email: string | null;
  foto_caminho: string;
  responsavel_nome: string | null;
  responsavel_telefone: string | null;
  responsavel_parentesco: string | null;
  responsavel_parentesco_descricao: string | null;
  consentimento_aceito_em: string;
  consentimento_versao: string;
  consentimento_pelo_responsavel: boolean;
  status: string;
  motivo_recusa: string | null;
  criada_em: string;
  alterada_em: string;
  alterada_por: string | null;
}

export function campeonatoParaLinha(c: Campeonato): CampeonatoLinha {
  return {
    id: c.id,
    nome: c.nome,
    data_evento: c.dataEvento.iso,
    prazo_inscricao: c.prazoInscricao.toISOString(),
    contato_organizacao: c.contatoOrganizacao,
    termo_versao: c.termo.versao,
    termo_texto: c.termo.texto,
    ativo: c.ativo,
  };
}

export function campeonatoDeLinha(l: CampeonatoLinha): Campeonato {
  return Campeonato.criar({
    id: l.id,
    nome: l.nome,
    dataEvento: l.data_evento,
    prazoInscricao: new Date(l.prazo_inscricao),
    contatoOrganizacao: l.contato_organizacao,
    termo: { versao: l.termo_versao, texto: l.termo_texto },
    ativo: l.ativo,
  });
}

export function inscricaoParaLinha(i: Inscricao): InscricaoLinha {
  const r = i.responsavel;
  return {
    id: i.id,
    campeonato_id: i.campeonatoId,
    nome: i.nome.valor,
    telefone: i.telefone.valor,
    nascimento: i.nascimento.iso,
    sexo: i.sexo.valor,
    faixa: i.faixa.valor,
    peso_kg: i.peso.kg,
    academia: i.academia.nome,
    email: i.email?.valor ?? null,
    foto_caminho: i.foto.caminho,
    responsavel_nome: r?.nome.valor ?? null,
    responsavel_telefone: r?.telefone.valor ?? null,
    responsavel_parentesco: r?.parentesco.tipo ?? null,
    responsavel_parentesco_descricao:
      r?.parentesco.tipo === 'outro' ? r.parentesco.descricao : null,
    consentimento_aceito_em: i.consentimento.aceitoEm.toISOString(),
    consentimento_versao: i.consentimento.versao,
    consentimento_pelo_responsavel: i.consentimento.aceitoPeloResponsavel,
    status: i.status.valor,
    motivo_recusa: i.motivoRecusa ?? null,
    criada_em: i.criadaEm.toISOString(),
    alterada_em: i.alteradaEm.toISOString(),
    alterada_por: i.alteradaPor ?? null,
  };
}

export function inscricaoDeLinha(l: InscricaoLinha): Inscricao {
  const responsavel =
    l.responsavel_nome !== null &&
    l.responsavel_telefone !== null &&
    l.responsavel_parentesco !== null
      ? Responsavel.criar({
          nome: l.responsavel_nome,
          telefone: l.responsavel_telefone,
          parentesco: l.responsavel_parentesco,
          ...(l.responsavel_parentesco_descricao !== null
            ? { descricaoParentesco: l.responsavel_parentesco_descricao }
            : {}),
        })
      : undefined;
  const email = l.email !== null ? Email.criar(l.email) : undefined;
  return Inscricao.reconstituir({
    id: l.id,
    campeonatoId: l.campeonato_id,
    nome: NomeCompleto.criar(l.nome),
    telefone: Telefone.criar(l.telefone),
    nascimento: DataNascimento.criar(l.nascimento),
    sexo: Sexo.criar(l.sexo),
    faixa: Faixa.criar(l.faixa),
    peso: Peso.criar(Number(l.peso_kg)),
    academia: Academia.criar(l.academia),
    ...(email ? { email } : {}),
    foto: FotoRef.criar(l.foto_caminho),
    ...(responsavel ? { responsavel } : {}),
    consentimento: Consentimento.criar({
      aceitoEm: new Date(l.consentimento_aceito_em),
      versao: l.consentimento_versao,
      aceitoPeloResponsavel: l.consentimento_pelo_responsavel,
    }),
    status: StatusInscricao.criar(l.status),
    ...(l.motivo_recusa !== null ? { motivoRecusa: l.motivo_recusa } : {}),
    criadaEm: new Date(l.criada_em),
    alteradaEm: new Date(l.alterada_em),
    ...(l.alterada_por !== null ? { alteradaPor: l.alterada_por } : {}),
  });
}
