import type { Clock } from '../../ports';

export class FixedClock implements Clock {
  private instante: Date;
  constructor(inicial: Date) {
    this.instante = new Date(inicial);
  }
  agora(): Date {
    return new Date(this.instante);
  }
  avancar(ms: number): void {
    this.instante = new Date(this.instante.getTime() + ms);
  }
  definir(instante: Date): void {
    this.instante = new Date(instante);
  }
}
