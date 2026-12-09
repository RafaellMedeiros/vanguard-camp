import type { Clock, RateLimiter } from '@vanguard-camp/application';

export interface ConfigLimite {
  limite: number;
  janelaMs: number;
}

/** Janela deslizante por chave; só tentativas permitidas contam. */
export class InMemoryRateLimiter implements RateLimiter {
  private readonly tentativas = new Map<string, number[]>();
  constructor(
    private readonly config: ConfigLimite,
    private readonly clock: Clock,
  ) {}

  async tentar(chave: string): Promise<boolean> {
    const agora = this.clock.agora().getTime();
    const recentes = (this.tentativas.get(chave) ?? []).filter(
      (t) => t > agora - this.config.janelaMs,
    );
    const permitida = recentes.length < this.config.limite;
    if (permitida) recentes.push(agora);
    this.tentativas.set(chave, recentes);
    return permitida;
  }
}
