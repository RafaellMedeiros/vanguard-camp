import type { SupabaseClient } from '@supabase/supabase-js';
import type { FiltroInscricoes, InscricaoRepository } from '@vanguard-camp/application';
import type { DataNascimento, Inscricao, Telefone } from '@vanguard-camp/domain';
import { garantir } from './erro';
import { inscricaoDeLinha, inscricaoParaLinha, type InscricaoLinha } from './mapeadores';

const semAcento = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export class SupabaseInscricaoRepository implements InscricaoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async salvar(inscricao: Inscricao): Promise<void> {
    const { error } = await this.db.from('inscricoes').upsert(inscricaoParaLinha(inscricao));
    garantir('salvar inscrição', error);
  }

  async porId(id: string): Promise<Inscricao | undefined> {
    const { data, error } = await this.db
      .from('inscricoes')
      .select('*')
      .eq('id', id)
      .maybeSingle<InscricaoLinha>();
    garantir('buscar inscrição', error);
    return data ? inscricaoDeLinha(data) : undefined;
  }

  async buscarAtivaPor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
    excetoId?: string,
  ): Promise<Inscricao | undefined> {
    let consulta = this.db
      .from('inscricoes')
      .select('*')
      .eq('campeonato_id', campeonatoId)
      .eq('telefone', telefone.valor)
      .eq('nascimento', nascimento.iso)
      .in('status', ['pendente', 'aprovada']);
    if (excetoId !== undefined) consulta = consulta.neq('id', excetoId);
    const { data, error } = await consulta.limit(1).returns<InscricaoLinha[]>();
    garantir('buscar inscrição ativa', error);
    return data?.[0] ? inscricaoDeLinha(data[0]) : undefined;
  }

  async maisRecentePor(
    campeonatoId: string,
    telefone: Telefone,
    nascimento: DataNascimento,
  ): Promise<Inscricao | undefined> {
    const { data, error } = await this.db
      .from('inscricoes')
      .select('*')
      .eq('campeonato_id', campeonatoId)
      .eq('telefone', telefone.valor)
      .eq('nascimento', nascimento.iso)
      .order('criada_em', { ascending: false })
      .limit(1)
      .returns<InscricaoLinha[]>();
    garantir('buscar inscrição mais recente', error);
    return data?.[0] ? inscricaoDeLinha(data[0]) : undefined;
  }

  async listar(campeonatoId: string, filtro: FiltroInscricoes = {}): Promise<Inscricao[]> {
    let consulta = this.db.from('inscricoes').select('*').eq('campeonato_id', campeonatoId);
    if (filtro.status !== undefined) consulta = consulta.eq('status', filtro.status);
    const { data, error } = await consulta
      .order('criada_em', { ascending: false })
      .returns<InscricaoLinha[]>();
    garantir('listar inscrições', error);
    const inscricoes = (data ?? []).map(inscricaoDeLinha);
    // Busca por nome sem acento/caixa feita aqui: o volume por campeonato é pequeno e evita
    // depender da extensão `unaccent` do Postgres.
    const busca = filtro.busca === undefined ? '' : semAcento(filtro.busca.trim());
    return busca === ''
      ? inscricoes
      : inscricoes.filter((i) => semAcento(i.nome.valor).includes(busca));
  }

  async remover(id: string): Promise<void> {
    const { error } = await this.db.from('inscricoes').delete().eq('id', id);
    garantir('remover inscrição', error);
  }
}
