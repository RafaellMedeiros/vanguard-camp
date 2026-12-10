'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { exigirAdmin } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import { mapearErroParaMensagem } from '@/lib/erros';
import { parsePedidoEditarInscricao } from '@/lib/parsers';

export interface ResultadoAcaoAdmin {
  ok: boolean;
  mensagem?: string;
}

export async function aprovarInscricaoAction(id: string): Promise<ResultadoAcaoAdmin> {
  try {
    const admin = await exigirAdmin();
    const { aprovarInscricao } = obterContainer();
    await aprovarInscricao.executar({ id, admin: admin.email });
    revalidatePath('/admin');
    revalidatePath(`/admin/inscricoes/${id}`);
    return { ok: true, mensagem: 'Inscrição aprovada com sucesso.' };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}

export async function recusarInscricaoAction(
  id: string,
  motivo: string,
): Promise<ResultadoAcaoAdmin> {
  try {
    const admin = await exigirAdmin();
    const { recusarInscricao } = obterContainer();
    await recusarInscricao.executar({ id, motivo, admin: admin.email });
    revalidatePath('/admin');
    revalidatePath(`/admin/inscricoes/${id}`);
    return { ok: true, mensagem: 'Inscrição recusada.' };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}

export async function voltarParaPendenteAction(id: string): Promise<ResultadoAcaoAdmin> {
  try {
    const admin = await exigirAdmin();
    const { alterarStatus } = obterContainer();
    await alterarStatus.executar({ id, status: 'pendente', admin: admin.email });
    revalidatePath('/admin');
    revalidatePath(`/admin/inscricoes/${id}`);
    return { ok: true, mensagem: 'Inscrição retornada para pendente.' };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}

export async function editarInscricaoAction(
  id: string,
  _anterior: ResultadoAcaoAdmin,
  formData: FormData,
): Promise<ResultadoAcaoAdmin> {
  try {
    const admin = await exigirAdmin();
    const pedido = await parsePedidoEditarInscricao(formData, id, admin.email);
    const { editarInscricao } = obterContainer();
    await editarInscricao.executar(pedido);
    revalidatePath('/admin');
    revalidatePath(`/admin/inscricoes/${id}`);
    return { ok: true, mensagem: 'Alterações salvas com sucesso.' };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}

export async function excluirInscricaoAction(id: string): Promise<ResultadoAcaoAdmin> {
  try {
    const admin = await exigirAdmin();
    const { excluirInscricao } = obterContainer();
    await excluirInscricao.executar({ id, admin: admin.email });
    revalidatePath('/admin');
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
  redirect('/admin');
}
