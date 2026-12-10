'use client';

import {
  AlertTriangle,
  ArrowLeft,
  Headset,
  Search,
  SearchX,
  UserPlus,
} from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { BadgeFaixa, BadgeStatus } from '@/components/badges';
import { MarcaVanguard } from '@/components/marca-vanguard';
import { consultarInscricaoAction, type EstadoAcaoConsulta } from './actions';

function mascaraTelefone(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length <= 2) return digitos ? `(${digitos}` : '';
  if (digitos.length <= 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

function mascaraData(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

const ESTADO_INICIAL: EstadoAcaoConsulta = { status: 'inicial' };

export function FormularioConsulta({ nomeCampeonato }: { nomeCampeonato?: string }) {
  const [estado, acao, consultando] = useActionState(consultarInscricaoAction, ESTADO_INICIAL);
  const [telefone, setTelefone] = useState('');
  const [nascimento, setNascimento] = useState('');

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-light-surface">
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <MarcaVanguard />
          <Link
            href="/inscricao"
            className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap px-2 text-xs font-semibold text-light-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inscrição</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-4 py-5 pb-10">
        <section className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold text-light-on-surface">
            Consultar inscrição
          </h1>
          {nomeCampeonato ? (
            <p className="text-sm font-medium text-light-primary">{nomeCampeonato}</p>
          ) : null}
          <p className="text-sm text-light-on-surface-variant">
            Informe o telefone celular e a data de nascimento usados na inscrição.
          </p>
        </section>

        <form
          action={acao}
          className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4"
        >
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface">
              Telefone celular (com DDD)
            </span>
            <input
              type="tel"
              name="telefone"
              inputMode="numeric"
              required
              value={telefone}
              onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
              placeholder="(11) 99999-9999"
              className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-base text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-light-on-surface">Data de nascimento</span>
            <input
              type="text"
              name="nascimento"
              inputMode="numeric"
              required
              value={nascimento}
              onChange={(e) => setNascimento(mascaraData(e.target.value))}
              placeholder="DD/MM/AAAA"
              className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-base text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            disabled={consultando}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-light-primary px-4 py-3 text-base font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{consultando ? 'Consultando...' : 'Consultar status'}</span>
          </button>
        </form>

        {/* Erro (ex.: rate limit ou sem campeonato ativo) */}
        {estado.status === 'erro' ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-light-error bg-light-error-container p-4 text-sm text-light-on-error-container"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="font-medium">{estado.mensagem}</p>
          </div>
        ) : null}

        {/* Resultado: Não encontrada (mensagem genérica) */}
        {estado.status === 'resultado' && !estado.dados.encontrada ? (
          <article className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-light-surface-container text-light-on-surface-variant">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-lg font-bold text-light-on-surface">
                Nenhuma inscrição encontrada
              </h2>
              <p className="text-sm text-light-on-surface-variant">
                Não encontramos uma inscrição com os dados informados. Confira o telefone e a data
                de nascimento ou fale com a organização.
              </p>
            </div>
            <div className="flex items-start gap-2.5 rounded-lg border border-light-surface-container-high bg-light-surface-container-low p-3 text-left text-xs text-light-on-surface">
              <Headset className="mt-0.5 h-4 w-4 shrink-0 text-light-on-surface-variant" />
              <p>
                Contato da organização: <strong>{estado.dados.contatoOrganizacao}</strong>
              </p>
            </div>
          </article>
        ) : null}

        {/* Resultado: Encontrada (somente foto, nome, faixa, status e motivo da recusa) */}
        {estado.status === 'resultado' && estado.dados.encontrada ? (
          <article className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
            <div className="flex items-center gap-4">
              <img
                src={estado.dados.fotoUrl}
                alt={`Foto de ${estado.dados.nome}`}
                className="h-20 w-20 shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h2 className="truncate font-display text-lg font-bold text-light-on-surface">
                  {estado.dados.nome}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <BadgeFaixa faixa={estado.dados.faixa} />
                  <BadgeStatus status={estado.dados.status} />
                </div>
              </div>
            </div>

            {estado.dados.status === 'pendente' ? (
              <p className="rounded-lg bg-status-pending-bg/60 p-3 text-xs text-status-pending-fg">
                Sua inscrição está em análise pela organização. Consulte novamente em breve.
              </p>
            ) : null}

            {estado.dados.status === 'aprovada' ? (
              <p className="rounded-lg bg-status-approved-bg/60 p-3 text-xs text-status-approved-fg">
                Sua inscrição foi aprovada! Você está confirmado(a) no campeonato.
              </p>
            ) : null}

            {estado.dados.status === 'recusada' ? (
              <div className="flex flex-col gap-3 rounded-lg border border-status-rejected/30 bg-status-rejected-bg/60 p-3 text-xs text-status-rejected-fg">
                <div>
                  <p className="font-semibold">Motivo da recusa:</p>
                  <p className="mt-1">{estado.dados.motivoRecusa}</p>
                </div>
                <Link
                  href="/inscricao"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-light-primary px-3 py-2 text-xs font-semibold text-light-on-primary hover:bg-light-primary-container"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Fazer nova inscrição</span>
                </Link>
              </div>
            ) : null}
          </article>
        ) : null}
      </main>
    </div>
  );
}
