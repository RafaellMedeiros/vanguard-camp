import { Trophy } from 'lucide-react';
import Link from 'next/link';
import { AdminHeader } from '@/components/admin-header';
import { exigirAdmin } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import { formatarDataHoraBr } from '@/lib/formatadores';
import { ListaInscricoesClient, type ItemInscricaoLista } from './lista-inscricoes';

export const dynamic = 'force-dynamic';

export default async function AdminInscricoesPage() {
  const admin = await exigirAdmin();
  const { campeonatos, listarInscricoes, fotos } = obterContainer();
  const ativo = await campeonatos.obterAtivo();

  if (!ativo) {
    return (
      <div className="min-h-screen bg-light-background">
        <AdminHeader adminEmail={admin.email} abaAtiva="inscricoes" />
        <main className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8">
          <article className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-light-surface-container text-light-on-surface-variant">
              <Trophy className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold">Nenhum campeonato ativo</h1>
            <p className="text-sm text-light-on-surface-variant">
              Crie e ative um campeonato para começar a receber e gerenciar inscrições.
            </p>
            <Link
              href="/admin/campeonatos"
              className="rounded-lg bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary hover:bg-light-primary-container"
            >
              Ir para Campeonatos
            </Link>
          </article>
        </main>
      </div>
    );
  }

  const inscricoes = await listarInscricoes.executar({ campeonatoId: ativo.id });

  const itens: ItemInscricaoLista[] = await Promise.all(
    inscricoes.map(async (i) => ({
      id: i.id,
      nome: i.nome.valor,
      fotoUrl: await fotos.urlAssinada(i.foto),
      academia: i.academia.nome,
      faixa: i.faixa.valor,
      status: i.status.valor,
      ehMenor: ativo.ehMenorNaDataDoEvento(i.nascimento),
      criadaEmBr: formatarDataHoraBr(i.criadaEm),
    })),
  );

  return (
    <div className="min-h-screen bg-light-background">
      <AdminHeader adminEmail={admin.email} abaAtiva="inscricoes" />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8">
        <ListaInscricoesClient nomeCampeonato={ativo.nome} itens={itens} />
      </main>
    </div>
  );
}
