import type { AuditLog, Clock, InscricaoRepository } from '../ports';

/** Dependências comuns aos casos de uso do admin que mudam o estado de uma inscrição. */
export interface DependenciasMudancaDeStatus {
  inscricoes: InscricaoRepository;
  auditoria: AuditLog;
  clock: Clock;
}
