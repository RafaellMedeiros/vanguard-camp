import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuditLog, RegistroAuditoria } from '@vanguard-camp/application';
import { garantir } from './erro';

/** Só {ação, id da inscrição, admin, data}: nunca dados pessoais. */
export class SupabaseAuditLog implements AuditLog {
  constructor(private readonly db: SupabaseClient) {}

  async registrar(registro: RegistroAuditoria): Promise<void> {
    const { error } = await this.db.from('audit_log').insert({
      acao: registro.acao,
      inscricao_id: registro.inscricaoId,
      admin: registro.admin,
      em: registro.em.toISOString(),
    });
    garantir('registrar auditoria', error);
  }
}
