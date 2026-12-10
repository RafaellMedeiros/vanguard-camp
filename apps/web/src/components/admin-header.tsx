import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { sairAdminAction } from '@/app/admin/login/actions';
import { MarcaVanguard } from './marca-vanguard';

interface AdminHeaderProps {
  adminEmail: string;
  abaAtiva: 'inscricoes' | 'campeonatos';
}

export function AdminHeader({ adminEmail, abaAtiva }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-6">
          <MarcaVanguard sufixo="Admin" href="/admin" tamanho="sm" />
          <nav aria-label="Navegação administrativa" className="flex items-center gap-1">
            <Link
              href="/admin"
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                abaAtiva === 'inscricoes'
                  ? 'bg-light-surface-variant text-light-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              Inscrições
            </Link>
            <Link
              href="/admin/campeonatos"
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                abaAtiva === 'campeonatos'
                  ? 'bg-light-surface-variant text-light-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              Campeonatos
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-light-on-surface-variant sm:inline">
            {adminEmail}
          </span>
          <form action={sairAdminAction}>
            <button
              type="submit"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
