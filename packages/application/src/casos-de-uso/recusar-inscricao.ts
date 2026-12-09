import { InscricaoNaoEncontrada } from '../erros';
import type { DependenciasMudancaDeStatus } from './dependencias-admin';

export class RecusarInscricao {
  constructor(private readonly dep: DependenciasMudancaDeStatus) {}

  async executar({
    id,
    motivo,
    admin,
  }: {
    id: string;
    motivo: string;
    admin: string;
  }): Promise<void> {
    const { inscricoes, auditoria, clock } = this.dep;
    const inscricao = await inscricoes.porId(id);
    if (!inscricao) throw new InscricaoNaoEncontrada();

    const agora = clock.agora();
    await inscricoes.salvar(inscricao.recusar(motivo, admin, agora));
    await auditoria.registrar({ acao: 'recusar', inscricaoId: id, admin, em: agora });
  }
}
