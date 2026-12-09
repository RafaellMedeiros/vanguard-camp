import type { AuditLog, RegistroAuditoria } from '../../ports';

export class InMemoryAuditLog implements AuditLog {
  readonly registros: RegistroAuditoria[] = [];
  async registrar(registro: RegistroAuditoria): Promise<void> {
    this.registros.push(registro);
  }
}
