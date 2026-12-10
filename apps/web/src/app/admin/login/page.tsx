import { redirect } from 'next/navigation';
import { obterAdminAutenticado } from '@/lib/auth';
import { FormularioLoginAdmin } from './formulario-login';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const admin = await obterAdminAutenticado();
  if (admin) redirect('/admin');

  return (
    <div className="flex min-h-screen items-center justify-center bg-light-background px-4 py-8">
      <article className="flex w-full max-w-[380px] flex-col gap-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-7 shadow-xs">
        <header className="flex flex-col items-center gap-2 text-center">
          <img
            src="/vanguard-logo.png"
            alt="Logo Vanguard"
            className="h-14 w-14 rounded-full bg-brand-black object-cover"
          />
          <h1 className="font-display text-xl font-bold tracking-tight text-light-on-surface">
            VANGUARD CAMP
          </h1>
          <p className="text-xs font-medium text-light-on-surface-variant">Área da Organização</p>
        </header>

        <FormularioLoginAdmin />

        <footer className="border-t border-light-surface-container-high pt-4 text-center text-xs text-light-on-surface-variant">
          Acesso restrito à equipe organizadora
        </footer>
      </article>
    </div>
  );
}
