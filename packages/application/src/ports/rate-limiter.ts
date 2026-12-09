export interface RateLimiter {
  /** Registra uma tentativa para a chave (ex.: IP); `false` se estourou o limite da janela. */
  tentar(chave: string): Promise<boolean>;
}
