import type { StatusInscricaoValor } from '@vanguard-camp/domain';
import { NextResponse, type NextRequest } from 'next/server';
import { obterAdminAutenticado } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import { mapearErroParaMensagem } from '@/lib/erros';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const admin = await obterAdminAutenticado();
  if (!admin) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const statusParam = request.nextUrl.searchParams.get('status');
  const buscaParam = request.nextUrl.searchParams.get('busca')?.trim();

  const status =
    statusParam === 'pendente' || statusParam === 'aprovada' || statusParam === 'recusada'
      ? (statusParam as StatusInscricaoValor)
      : undefined;

  try {
    const { exportarInscricoesCsv } = obterContainer();
    const csv = await exportarInscricoesCsv.executar({
      ...(status ? { status } : {}),
      ...(buscaParam ? { busca: buscaParam } : {}),
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="inscricoes-vanguard-camp.csv"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (erro) {
    const mapeado = mapearErroParaMensagem(erro);
    return NextResponse.json({ erro: mapeado.mensagem }, { status: 400 });
  }
}
