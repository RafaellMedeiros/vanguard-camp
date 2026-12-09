import type { SupabaseClient } from '@supabase/supabase-js';
import type { RateLimiter } from '@vanguard-camp/application';
import { garantir } from './erro';

export interface ConfigRateLimit {
  /** Tentativas permitidas por janela (spec: 10 consultas por minuto por IP). */
  limite: number;
  janelaSegundos: number;
}

export const LIMITE_CONSULTA: ConfigRateLimit = { limite: 10, janelaSegundos: 60 };

/** Janela fixa em Postgres, via função atômica `rate_limit_tentar` (migration 0003). */
export class SupabaseRateLimiter implements RateLimiter {
  constructor(
    private readonly db: SupabaseClient,
    private readonly config: ConfigRateLimit = LIMITE_CONSULTA,
  ) {}

  async tentar(chave: string): Promise<boolean> {
    const { data, error } = await this.db.rpc('rate_limit_tentar', {
      p_chave: chave,
      p_limite: this.config.limite,
      p_janela_segundos: this.config.janelaSegundos,
    });
    garantir('registrar tentativa', error);
    return data === true;
  }
}
