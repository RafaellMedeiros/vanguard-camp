import { InscricaoNaoEncontrada } from '../erros';
import type { AuditLog, Clock, FotoStorage, InscricaoRepository } from '../ports';

export interface DependenciasExcluirInscricao {
  inscricoes: InscricaoRepository;
  fotos: FotoStorage;
  auditoria: AuditLog;
  clock: Clock;
}

/** Exclusão definitiva: remove o registro e a foto; a auditoria guarda só o fato (sem dados pessoais). */
export class ExcluirInscricao {
  constructor(private readonly dep: DependenciasExcluirInscricao) {}

  async executar({ id, admin }: { id: string; admin: string }): Promise<void> {
    const { inscricoes, fotos, auditoria, clock } = this.dep;
    const inscricao = await inscricoes.porId(id);
    if (!inscricao) throw new InscricaoNaoEncontrada();

    // A foto sai primeiro: se falhar, o registro permanece e a exclusão pode ser repetida,
    // em vez de deixar uma foto de alguém sem registro que a aponte.
    await fotos.remover(inscricao.foto);
    await inscricoes.remover(id);
    await auditoria.registrar({ acao: 'excluir', inscricaoId: id, admin, em: clock.agora() });
  }
}
