'use server';

import { obterContainer } from '@/lib/container';
import { mapearErroParaMensagem } from '@/lib/erros';
import { parsePedidoInscricao } from '@/lib/parsers';

export type EstadoAcaoInscricao =
  | { ok: false; erro?: string; codigo?: string; contatoOrganizacao?: string }
  | { ok: true; inscricaoId: string; status: 'pendente' };

export async function enviarInscricaoAction(
  _anterior: EstadoAcaoInscricao,
  formData: FormData,
): Promise<EstadoAcaoInscricao> {
  try {
    const pedido = await parsePedidoInscricao(formData);
    const { realizarInscricao } = obterContainer();
    const resultado = await realizarInscricao.executar(pedido);
    return {
      ok: true,
      inscricaoId: resultado.inscricaoId,
      status: resultado.status,
    };
  } catch (erro) {
    const mapeado = mapearErroParaMensagem(erro);
    return {
      ok: false,
      erro: mapeado.mensagem,
      codigo: mapeado.codigo,
      ...(mapeado.contatoOrganizacao ? { contatoOrganizacao: mapeado.contatoOrganizacao } : {}),
    };
  }
}
