import type { Inscricao } from '@vanguard-camp/domain';
import { InscricaoConflitante } from '../erros';
import type { InscricaoRepository } from '../ports';

/** Reativar uma inscrição não pode duplicar outra ativa com o mesmo telefone + nascimento. */
export async function garantirUnicidade(
  inscricoes: InscricaoRepository,
  inscricao: Inscricao,
): Promise<void> {
  const conflito = await inscricoes.buscarAtivaPor(
    inscricao.campeonatoId,
    inscricao.telefone,
    inscricao.nascimento,
    inscricao.id,
  );
  if (conflito) throw new InscricaoConflitante(conflito.id);
}
