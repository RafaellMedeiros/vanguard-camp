import type { Campeonato } from './campeonato';
import type { DataNascimento } from './data-nascimento';
import { FotoInvalida, MotivoRecusaObrigatorio, ResponsavelObrigatorio } from './erros';
import type { Faixa, Sexo } from './listas-fechadas';
import { StatusInscricao } from './listas-fechadas';
import type { Peso } from './peso';
import { Consentimento, type Responsavel } from './responsavel';
import type { Telefone } from './telefone';
import type { Academia, Email, NomeCompleto } from './texto';

/** Referência (caminho no storage privado) da foto do atleta. */
export class FotoRef {
  private constructor(readonly caminho: string) {}
  static criar(caminho: string): FotoRef {
    const c = caminho.trim();
    if (c === '') throw new FotoInvalida();
    return new FotoRef(c);
  }
}

export interface DadosAtleta {
  nome: NomeCompleto;
  telefone: Telefone;
  nascimento: DataNascimento;
  sexo: Sexo;
  faixa: Faixa;
  peso: Peso;
  academia: Academia;
  email?: Email;
}

export interface DadosCriarInscricao extends DadosAtleta {
  id: string;
  campeonato: Campeonato;
  foto: FotoRef;
  /** Obrigatório para menor na data do evento; ignorado para maior. */
  responsavel?: Responsavel;
  /** Momento do aceite do termo (a versão vem do campeonato). */
  aceiteEm: Date;
  criadaEm: Date;
}

export type AlteracoesInscricao = Partial<Omit<DadosAtleta, 'email'>> & {
  /** `null` remove o e-mail. */
  email?: Email | null;
  responsavel?: Responsavel;
};

export interface ContextoEdicao {
  campeonato: Campeonato;
  alteradaPor: string;
  agora: Date;
}

/** Estado completo de uma inscrição, como persistido (usado para reconstituí-la do banco). */
export interface EstadoInscricao extends DadosAtleta {
  id: string;
  campeonatoId: string;
  foto: FotoRef;
  responsavel?: Responsavel;
  consentimento: Consentimento;
  status: StatusInscricao;
  motivoRecusa?: string;
  criadaEm: Date;
  alteradaEm: Date;
  alteradaPor?: string;
}

/** Agregado imutável: cada operação devolve uma nova `Inscricao`. */
export class Inscricao {
  readonly id: string;
  readonly campeonatoId: string;
  readonly nome: NomeCompleto;
  readonly telefone: Telefone;
  readonly nascimento: DataNascimento;
  readonly sexo: Sexo;
  readonly faixa: Faixa;
  readonly peso: Peso;
  readonly academia: Academia;
  readonly email?: Email;
  readonly foto: FotoRef;
  readonly responsavel?: Responsavel;
  readonly consentimento: Consentimento;
  readonly status: StatusInscricao;
  readonly motivoRecusa?: string;
  readonly criadaEm: Date;
  readonly alteradaEm: Date;
  readonly alteradaPor?: string;

  private constructor(estado: EstadoInscricao) {
    this.id = estado.id;
    this.campeonatoId = estado.campeonatoId;
    this.nome = estado.nome;
    this.telefone = estado.telefone;
    this.nascimento = estado.nascimento;
    this.sexo = estado.sexo;
    this.faixa = estado.faixa;
    this.peso = estado.peso;
    this.academia = estado.academia;
    if (estado.email) this.email = estado.email;
    this.foto = estado.foto;
    if (estado.responsavel) this.responsavel = estado.responsavel;
    this.consentimento = estado.consentimento;
    this.status = estado.status;
    if (estado.motivoRecusa !== undefined) this.motivoRecusa = estado.motivoRecusa;
    this.criadaEm = estado.criadaEm;
    this.alteradaEm = estado.alteradaEm;
    if (estado.alteradaPor !== undefined) this.alteradaPor = estado.alteradaPor;
  }

  static criar(dados: DadosCriarInscricao): Inscricao {
    const menor = dados.campeonato.ehMenorNaDataDoEvento(dados.nascimento);
    if (menor && !dados.responsavel) throw new ResponsavelObrigatorio();
    const { campeonato, aceiteEm, responsavel, ...resto } = dados;
    return new Inscricao({
      ...resto,
      campeonatoId: campeonato.id,
      ...(menor && responsavel ? { responsavel } : {}),
      consentimento: Consentimento.criar({
        aceitoEm: aceiteEm,
        versao: campeonato.termo.versao,
        aceitoPeloResponsavel: menor,
      }),
      status: StatusInscricao.criar('pendente'),
      alteradaEm: dados.criadaEm,
    });
  }

  /**
   * Reconstitui uma inscrição já persistida. Não revalida regras de criação (o estado veio de
   * um agregado válido); os objetos de valor do estado já garantem o formato de cada campo.
   */
  static reconstituir(estado: EstadoInscricao): Inscricao {
    return new Inscricao(estado);
  }

  estaAtiva(): boolean {
    return this.status.estaAtiva();
  }

  aprovar(alteradaPor: string, agora: Date): Inscricao {
    return this.mudarStatus('aprovada', undefined, alteradaPor, agora);
  }

  recusar(motivo: string, alteradaPor: string, agora: Date): Inscricao {
    const m = motivo.trim();
    if (m === '') throw new MotivoRecusaObrigatorio();
    return this.mudarStatus('recusada', m, alteradaPor, agora);
  }

  voltarParaPendente(alteradaPor: string, agora: Date): Inscricao {
    return this.mudarStatus('pendente', undefined, alteradaPor, agora);
  }

  /**
   * Edita qualquer campo e revalida a menoridade na data do evento: menor exige responsável;
   * quem passa a ser maior perde o responsável. O aceite original do termo é preservado
   * (é um fato histórico) e o status não muda.
   */
  editar(alteracoes: AlteracoesInscricao, ctx: ContextoEdicao): Inscricao {
    const { email, responsavel: novoResponsavel, ...campos } = alteracoes;
    const definidos = Object.fromEntries(Object.entries(campos).filter(([, v]) => v !== undefined));
    const { email: emailAtual, responsavel: responsavelAtual, ...base } = this.estado();
    const nascimento = alteracoes.nascimento ?? this.nascimento;
    const menor = ctx.campeonato.ehMenorNaDataDoEvento(nascimento);
    const responsavel = novoResponsavel ?? responsavelAtual;
    if (menor && !responsavel) throw new ResponsavelObrigatorio();
    const emailFinal = email === undefined ? emailAtual : (email ?? undefined);
    return new Inscricao({
      ...base,
      ...definidos,
      ...(emailFinal ? { email: emailFinal } : {}),
      ...(menor && responsavel ? { responsavel } : {}),
      alteradaPor: ctx.alteradaPor,
      alteradaEm: ctx.agora,
    });
  }

  trocarFoto(foto: FotoRef, alteradaPor: string, agora: Date): Inscricao {
    return new Inscricao({ ...this.estado(), foto, alteradaPor, alteradaEm: agora });
  }

  private mudarStatus(
    status: 'pendente' | 'aprovada' | 'recusada',
    motivoRecusa: string | undefined,
    alteradaPor: string,
    agora: Date,
  ): Inscricao {
    const resto = this.estado();
    delete resto.motivoRecusa;
    return new Inscricao({
      ...resto,
      status: StatusInscricao.criar(status),
      ...(motivoRecusa !== undefined ? { motivoRecusa } : {}),
      alteradaPor,
      alteradaEm: agora,
    });
  }

  private estado(): EstadoInscricao {
    return { ...this };
  }
}
