'use client';

import { AlertTriangle } from 'lucide-react';
import { useActionState } from 'react';
import { entrarAdminAction, type EstadoLoginAdmin } from './actions';

const ESTADO_INICIAL: EstadoLoginAdmin = {};

export function FormularioLoginAdmin() {
  const [estado, acao, entrando] = useActionState(entrarAdminAction, ESTADO_INICIAL);

  return (
    <form action={acao} className="flex flex-col gap-4">
      {estado.erro ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-light-error bg-light-error-container p-3 text-xs font-medium text-light-on-error-container"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{estado.erro}</span>
        </div>
      ) : null}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-light-on-surface">E-mail</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="admin@vanguard.com.br"
          className="min-h-[44px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-light-on-surface">Senha</span>
        <input
          type="password"
          name="senha"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="min-h-[44px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
        />
      </label>

      <button
        type="submit"
        disabled={entrando}
        className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-light-primary px-4 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60"
      >
        {entrando ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}
