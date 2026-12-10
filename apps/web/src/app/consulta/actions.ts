'use server';

import type { ResultadoConsulta } from '@vanguard-camp/application';
import { headers } from 'next/headers';
import { obterContainer } from '@/lib/container';
import { mapearErroParaMensagem } from '@/lib/erros';
import { parsePedidoConsulta } from '@/lib/parsers';

export type EstadoAcaoConsulta =
  | { status: 'inicial' }
  | { status: 'erro'; mensagem: string; codigo: string }
  | { status: 'resultado'; dados: ResultadoConsulta };

async function extrairIpCliente(): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for');
  if (forwarded) {
    const primeiro = forwarded.split(',')[0]?.trim();
    if (primeiro) return primeiro;
  }
  return h.get('x-real-ip')?.trim() || '127.0.0.1';
}

export async function consultarInscricaoAction(
  _anterior: EstadoAcaoConsulta,
  formData: FormData,
): Promise<EstadoAcaoConsulta> {
  try {
    const ip = await extrairIpCliente();
    const pedido = parsePedidoConsulta(formData, ip);
    const { consultarInscricao } = obterContainer();
    const dados = await consultarInscricao.executar(pedido);
    return { status: 'resultado', dados };
  } catch (erro) {
    const mapeado = mapearErroParaMensagem(erro);
    return { status: 'erro', mensagem: mapeado.mensagem, codigo: mapeado.codigo };
  }
}
