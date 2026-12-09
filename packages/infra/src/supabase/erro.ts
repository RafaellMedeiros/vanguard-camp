import type { PostgrestError } from '@supabase/supabase-js';

/** Falha de infraestrutura (rede, banco, storage) — não é erro de domínio. */
export class ErroDeInfra extends Error {
  constructor(
    operacao: string,
    readonly causa: { message: string; code?: string },
  ) {
    super(`Supabase: falha ao ${operacao}: ${causa.message}`);
    this.name = 'ErroDeInfra';
  }
}

/** Lança `ErroDeInfra` se o resultado do PostgREST trouxe erro. */
export function garantir(operacao: string, erro: PostgrestError | null): void {
  if (erro) throw new ErroDeInfra(operacao, erro);
}
