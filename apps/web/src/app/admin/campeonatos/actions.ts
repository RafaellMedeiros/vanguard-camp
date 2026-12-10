'use server';

import { revalidatePath } from 'next/cache';
import { exigirAdmin } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import { mapearErroParaMensagem } from '@/lib/erros';
import { parsePedidoCampeonato } from '@/lib/parsers';

export interface ResultadoAcaoCampeonato {
  ok: boolean;
  mensagem?: string;
  campeonatoId?: string;
}

export async function salvarCampeonatoAction(
  _anterior: ResultadoAcaoCampeonato,
  formData: FormData,
): Promise<ResultadoAcaoCampeonato> {
  try {
    await exigirAdmin();
    const id = String(formData.get('id') ?? '').trim();
    const pedido = parsePedidoCampeonato(formData);
    const { criarCampeonato, editarCampeonato } = obterContainer();

    if (id) {
      await editarCampeonato.executar({ id, alteracoes: pedido });
      revalidatePath('/admin/campeonatos');
      revalidatePath('/admin');
      revalidatePath('/inscricao');
      revalidatePath('/consulta');
      return { ok: true, mensagem: 'Campeonato atualizado com sucesso.', campeonatoId: id };
    }

    const { campeonatoId } = await criarCampeonato.executar(pedido);
    revalidatePath('/admin/campeonatos');
    return {
      ok: true,
      mensagem: 'Campeonato criado como inativo. Clique em "Tornar ativo" quando quiser publicar.',
      campeonatoId,
    };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}

export async function ativarCampeonatoAction(id: string): Promise<ResultadoAcaoCampeonato> {
  try {
    await exigirAdmin();
    const { ativarCampeonato } = obterContainer();
    await ativarCampeonato.executar({ id });
    revalidatePath('/admin/campeonatos');
    revalidatePath('/admin');
    revalidatePath('/inscricao');
    revalidatePath('/consulta');
    return { ok: true, mensagem: 'Campeonato ativado com sucesso.' };
  } catch (erro) {
    return { ok: false, mensagem: mapearErroParaMensagem(erro).mensagem };
  }
}
