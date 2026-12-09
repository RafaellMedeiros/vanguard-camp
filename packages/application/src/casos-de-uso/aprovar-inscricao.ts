import { InscricaoNaoEncontrada } from '../erros';
import type { DependenciasMudancaDeStatus } from './dependencias-admin';
import { garantirUnicidade } from './garantir-unicidade';

export class AprovarInscricao {
  constructor(private readonly dep: DependenciasMudancaDeStatus) {}

  async executar({ id, admin }: { id: string; admin: string }): Promise<void> {
    const { inscricoes, auditoria, clock } = this.dep;
    const inscricao = await inscricoes.porId(id);
    if (!inscricao) throw new InscricaoNaoEncontrada();
    // Aprovar uma recusada é reabri-la: não pode duplicar outra ativa.
    if (!inscricao.estaAtiva()) await garantirUnicidade(inscricoes, inscricao);

    const agora = clock.agora();
    await inscricoes.salvar(inscricao.aprovar(admin, agora));
    await auditoria.registrar({ acao: 'aprovar', inscricaoId: id, admin, em: agora });
  }
}
