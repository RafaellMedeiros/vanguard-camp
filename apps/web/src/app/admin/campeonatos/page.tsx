import { TERMO_PADRAO } from '@vanguard-camp/application';
import { AdminHeader } from '@/components/admin-header';
import { exigirAdmin } from '@/lib/auth';
import { obterContainer } from '@/lib/container';
import { formatarDataBr, formatarDataHoraBr, paraDatetimeLocal } from '@/lib/formatadores';
import { CampeonatosClient, type CampeonatoAdminView } from './campeonatos-client';

export const dynamic = 'force-dynamic';

export default async function AdminCampeonatosPage() {
  const admin = await exigirAdmin();
  const { campeonatos, clock } = obterContainer();
  const agora = clock.agora();
  const todos = await campeonatos.listar();

  const lista: CampeonatoAdminView[] = todos.map((c) => ({
    id: c.id,
    nome: c.nome,
    dataEventoBr: formatarDataBr(c.dataEvento.iso),
    prazoInscricaoBr: formatarDataHoraBr(c.prazoInscricao),
    prazoDatetimeLocal: paraDatetimeLocal(c.prazoInscricao),
    contatoOrganizacao: c.contatoOrganizacao,
    termoVersao: c.termo.versao,
    termoTexto: c.termo.texto,
    ativo: c.ativo,
    inscricoesAbertas: c.inscricoesAbertas(agora),
  }));

  return (
    <div className="min-h-screen bg-light-background">
      <AdminHeader adminEmail={admin.email} abaAtiva="campeonatos" />
      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8">
        <CampeonatosClient lista={lista} termoPadrao={TERMO_PADRAO} />
      </main>
    </div>
  );
}
