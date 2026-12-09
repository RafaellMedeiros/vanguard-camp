import type { IdGenerator } from '@vanguard-camp/application';

export class SequentialIdGenerator implements IdGenerator {
  private contador = 0;
  constructor(private readonly prefixo = 'id') {}
  novo(): string {
    this.contador += 1;
    return `${this.prefixo}-${this.contador}`;
  }
}
