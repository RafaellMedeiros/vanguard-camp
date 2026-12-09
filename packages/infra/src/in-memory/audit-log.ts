import type { AuditLog, RegistroAuditoria } from '@vanguard-camp/application';

export class InMemoryAuditLog implements AuditLog {
  readonly registros: RegistroAuditoria[] = [];
  async registrar(registro: RegistroAuditoria): Promise<void> {
    this.registros.push(registro);
  }
}
