export type AcaoAuditada = 'aprovar' | 'recusar' | 'reabrir' | 'editar' | 'excluir';

/** Sem dados pessoais: só ação, id da inscrição, admin e data. */
export interface RegistroAuditoria {
  acao: AcaoAuditada;
  inscricaoId: string;
  admin: string;
  em: Date;
}

export interface AuditLog {
  registrar(registro: RegistroAuditoria): Promise<void>;
}
