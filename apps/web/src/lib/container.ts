import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import {
  AlterarStatus,
  AprovarInscricao,
  AtivarCampeonato,
  ConsultarInscricao,
  CriarCampeonato,
  EditarCampeonato,
  EditarInscricao,
  ExcluirInscricao,
  ExportarInscricoesCsv,
  ListarInscricoes,
  ObterDetalheInscricao,
  RealizarInscricao,
  RecusarInscricao,
  TERMO_PADRAO,
  type AuditLog,
  type CampeonatoRepository,
  type Clock,
  type FotoStorage,
  type IdGenerator,
  type InscricaoRepository,
  type RateLimiter,
} from '@vanguard-camp/application';
import {
  InMemoryAuditLog,
  InMemoryCampeonatoRepository,
  InMemoryInscricaoRepository,
  InMemoryRateLimiter,
} from '@vanguard-camp/application/in-memory';
import { Campeonato, FotoRef } from '@vanguard-camp/domain';
import type { ImagemEnviada } from '@vanguard-camp/application';
import {
  SupabaseAuditLog,
  SupabaseCampeonatoRepository,
  SupabaseFotoStorage,
  SupabaseInscricaoRepository,
  SupabaseRateLimiter,
} from '@vanguard-camp/infra/supabase';

export interface Container {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  limiter: RateLimiter;
  auditoria: AuditLog;
  clock: Clock;
  ids: IdGenerator;
  realizarInscricao: RealizarInscricao;
  consultarInscricao: ConsultarInscricao;
  listarInscricoes: ListarInscricoes;
  obterDetalheInscricao: ObterDetalheInscricao;
  aprovarInscricao: AprovarInscricao;
  recusarInscricao: RecusarInscricao;
  alterarStatus: AlterarStatus;
  editarInscricao: EditarInscricao;
  excluirInscricao: ExcluirInscricao;
  exportarInscricoesCsv: ExportarInscricoesCsv;
  criarCampeonato: CriarCampeonato;
  editarCampeonato: EditarCampeonato;
  ativarCampeonato: AtivarCampeonato;
}

const clockReal: Clock = { agora: () => new Date() };
const idsReais: IdGenerator = { novo: () => randomUUID() };

function montarCasosDeUso(dep: {
  campeonatos: CampeonatoRepository;
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  limiter: RateLimiter;
  auditoria: AuditLog;
  clock: Clock;
  ids: IdGenerator;
}): Container {
  return {
    ...dep,
    realizarInscricao: new RealizarInscricao(dep),
    consultarInscricao: new ConsultarInscricao(dep),
    listarInscricoes: new ListarInscricoes(dep),
    obterDetalheInscricao: new ObterDetalheInscricao(dep),
    aprovarInscricao: new AprovarInscricao(dep),
    recusarInscricao: new RecusarInscricao(dep),
    alterarStatus: new AlterarStatus(dep),
    editarInscricao: new EditarInscricao(dep),
    excluirInscricao: new ExcluirInscricao(dep),
    exportarInscricoesCsv: new ExportarInscricoesCsv(dep),
    criarCampeonato: new CriarCampeonato(dep),
    editarCampeonato: new EditarCampeonato(dep),
    ativarCampeonato: new AtivarCampeonato(dep),
  };
}

/** Armazenamento em memória para dev web: devolve Data URL real para renderizar no navegador. */
class DataUrlFotoStorage implements FotoStorage {
  private readonly arquivos = new Map<string, ImagemEnviada>();

  async salvar(
    campeonatoId: string,
    inscricaoId: string,
    imagem: ImagemEnviada,
  ): Promise<FotoRef> {
    const caminho = `${campeonatoId}/${inscricaoId}`;
    this.arquivos.set(caminho, imagem);
    return FotoRef.criar(caminho);
  }

  async urlAssinada(foto: FotoRef): Promise<string> {
    const imagem = this.arquivos.get(foto.caminho);
    if (!imagem) throw new Error(`Foto não encontrada: ${foto.caminho}`);
    const base64 = Buffer.from(imagem.bytes).toString('base64');
    return `data:${imagem.tipo};base64,${base64}`;
  }

  async remover(foto: FotoRef): Promise<void> {
    this.arquivos.delete(foto.caminho);
  }
}

const globalContainer = globalThis as unknown as {
  __vanguardContainerFakes?: Container;
};

function obterContainerFakes(): Container {
  if (globalContainer.__vanguardContainerFakes) {
    return globalContainer.__vanguardContainerFakes;
  }

  const campeonatos = new InMemoryCampeonatoRepository();
  const inscricoes = new InMemoryInscricaoRepository();
  const fotos = new DataUrlFotoStorage();
  const limiter = new InMemoryRateLimiter({ limite: 10, janelaMs: 60_000 }, clockReal);
  const auditoria = new InMemoryAuditLog();

  void campeonatos.salvar(
    Campeonato.criar({
      id: 'camp-vanguard-1',
      nome: '1º Campeonato Vanguard de Jiu-Jitsu',
      dataEvento: '2027-03-15',
      prazoInscricao: new Date('2027-03-10T23:59:00-03:00'),
      contatoOrganizacao: 'WhatsApp Secretaria Vanguard: (11) 98888-7777',
      termo: TERMO_PADRAO,
      ativo: true,
    }),
  );

  globalContainer.__vanguardContainerFakes = montarCasosDeUso({
    campeonatos,
    inscricoes,
    fotos,
    limiter,
    auditoria,
    clock: clockReal,
    ids: idsReais,
  });
  return globalContainer.__vanguardContainerFakes;
}

export function obterContainer(): Container {
  if (process.env.VANGUARD_USAR_FAKES === 'true') {
    return obterContainerFakes();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Variáveis NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias (ou defina VANGUARD_USAR_FAKES=true em desenvolvimento).',
    );
  }

  const db = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return montarCasosDeUso({
    campeonatos: new SupabaseCampeonatoRepository(db),
    inscricoes: new SupabaseInscricaoRepository(db),
    fotos: new SupabaseFotoStorage(db),
    limiter: new SupabaseRateLimiter(db),
    auditoria: new SupabaseAuditLog(db),
    clock: clockReal,
    ids: idsReais,
  });
}
