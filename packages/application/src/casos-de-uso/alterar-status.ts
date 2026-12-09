import type { StatusInscricaoValor } from '@vanguard-camp/domain';
import { InscricaoNaoEncontrada } from '../erros';
import { AprovarInscricao } from './aprovar-inscricao';
import type { DependenciasMudancaDeStatus } from './dependencias-admin';
import { garantirUnicidade } from './garantir-unicidade';
import { RecusarInscricao } from './recusar-inscricao';

export interface PedidoAlterarStatus {
  id: string;
  status: StatusInscricaoValor;
  /** Obrigatório ao recusar. */
  motivo?: string;
  admin: string;
}

/** O admin pode mudar o status em qualquer direção (correção de engano). */
export class AlterarStatus {
  constructor(private readonly dep: DependenciasMudancaDeStatus) {}

  async executar({ id, status, motivo, admin }: PedidoAlterarStatus): Promise<void> {
    if (status === 'aprovada') return new AprovarInscricao(this.dep).executar({ id, admin });
    if (status === 'recusada') {
      return new RecusarInscricao(this.dep).executar({ id, motivo: motivo ?? '', admin });
    }

    const { inscricoes, auditoria, clock } = this.dep;
    const inscricao = await inscricoes.porId(id);
    if (!inscricao) throw new InscricaoNaoEncontrada();
    if (!inscricao.estaAtiva()) await garantirUnicidade(inscricoes, inscricao);

    const agora = clock.agora();
    await inscricoes.salvar(inscricao.voltarParaPendente(admin, agora));
    await auditoria.registrar({ acao: 'reabrir', inscricaoId: id, admin, em: agora });
  }
}
