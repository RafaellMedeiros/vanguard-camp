import type { SupabaseClient } from '@supabase/supabase-js';
import type { CampeonatoRepository } from '@vanguard-camp/application';
import type { Campeonato } from '@vanguard-camp/domain';
import { garantir } from './erro';
import { campeonatoDeLinha, campeonatoParaLinha, type CampeonatoLinha } from './mapeadores';

/**
 * A invariante "um único ativo" é garantida no banco (índice único parcial + trigger que
 * desativa o anterior ao salvar um ativo).
 */
export class SupabaseCampeonatoRepository implements CampeonatoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async salvar(campeonato: Campeonato): Promise<void> {
    const { error } = await this.db.from('campeonatos').upsert(campeonatoParaLinha(campeonato));
    garantir('salvar campeonato', error);
  }

  async porId(id: string): Promise<Campeonato | undefined> {
    const { data, error } = await this.db
      .from('campeonatos')
      .select('*')
      .eq('id', id)
      .maybeSingle<CampeonatoLinha>();
    garantir('buscar campeonato', error);
    return data ? campeonatoDeLinha(data) : undefined;
  }

  async obterAtivo(): Promise<Campeonato | undefined> {
    const { data, error } = await this.db
      .from('campeonatos')
      .select('*')
      .eq('ativo', true)
      .maybeSingle<CampeonatoLinha>();
    garantir('buscar campeonato ativo', error);
    return data ? campeonatoDeLinha(data) : undefined;
  }

  async listar(): Promise<Campeonato[]> {
    const { data, error } = await this.db
      .from('campeonatos')
      .select('*')
      .order('data_evento', { ascending: false })
      .returns<CampeonatoLinha[]>();
    garantir('listar campeonatos', error);
    return (data ?? []).map(campeonatoDeLinha);
  }
}
