'use client';

import type { StatusInscricaoValor } from '@vanguard-camp/domain';
import { AlertTriangle, ChevronRight, Download, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { BadgeFaixa, BadgeStatus } from '@/components/badges';
import { aprovarInscricaoAction, recusarInscricaoAction } from './inscricoes/actions';

export interface ItemInscricaoLista {
  id: string;
  nome: string;
  fotoUrl: string;
  academia: string;
  faixa: string;
  status: StatusInscricaoValor;
  ehMenor: boolean;
  criadaEmBr: string;
}

interface ListaInscricoesProps {
  nomeCampeonato: string;
  itens: ItemInscricaoLista[];
}

function normalizarBusca(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function ListaInscricoesClient({ nomeCampeonato, itens }: ListaInscricoesProps) {
  const [filtroStatus, setFiltroStatus] = useState<'todas' | StatusInscricaoValor>('todas');
  const [busca, setBusca] = useState('');
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [modalRecusaId, setModalRecusaId] = useState<string | null>(null);
  const [motivoRecusa, setMotivoRecusa] = useState('');
  const [pendente, iniciarTransicao] = useTransition();

  const total = itens.length;
  const pendentes = itens.filter((i) => i.status === 'pendente').length;
  const aprovadas = itens.filter((i) => i.status === 'aprovada').length;
  const recusadas = itens.filter((i) => i.status === 'recusada').length;

  const buscaNorm = normalizarBusca(busca);
  const filtrados = itens.filter((item) => {
    if (filtroStatus !== 'todas' && item.status !== filtroStatus) return false;
    if (buscaNorm && !normalizarBusca(item.nome).includes(buscaNorm)) return false;
    return true;
  });

  const csvParams = new URLSearchParams();
  if (filtroStatus !== 'todas') csvParams.set('status', filtroStatus);
  if (busca.trim()) csvParams.set('busca', busca.trim());
  const csvHref = `/admin/api/exportar-csv${csvParams.toString() ? `?${csvParams.toString()}` : ''}`;

  function aprovarRapido(id: string) {
    setErroAcao(null);
    iniciarTransicao(async () => {
      const res = await aprovarInscricaoAction(id);
      if (!res.ok && res.mensagem) setErroAcao(res.mensagem);
    });
  }

  function confirmarRecusa() {
    if (!modalRecusaId) return;
    setErroAcao(null);
    const id = modalRecusaId;
    const motivo = motivoRecusa;
    iniciarTransicao(async () => {
      const res = await recusarInscricaoAction(id, motivo);
      if (!res.ok && res.mensagem) {
        setErroAcao(res.mensagem);
      } else {
        setModalRecusaId(null);
        setMotivoRecusa('');
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho da página */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-bold text-light-on-surface">Inscrições</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-light-on-surface-variant">
            <span>{nomeCampeonato}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-status-approved-bg px-2.5 py-0.5 text-xs font-semibold text-status-approved-fg">
              <span className="h-1.5 w-1.5 rounded-full bg-status-approved" />
              Campeonato Ativo
            </span>
          </div>
        </div>

        <a
          href={csvHref}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
        >
          <Download className="h-4 w-4 text-light-primary" aria-hidden="true" />
          <span>Exportar CSV</span>
        </a>
      </div>

      {/* Cards KPI */}
      <section aria-label="Resumo de inscrições" className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
          <p className="text-xs font-semibold text-light-on-surface-variant">Total</p>
          <p className="mt-1 font-mono text-3xl font-bold text-light-on-surface">{total}</p>
        </article>
        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
          <p className="text-xs font-semibold text-status-pending">Pendentes</p>
          <p className="mt-1 font-mono text-3xl font-bold text-light-on-surface">{pendentes}</p>
        </article>
        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
          <p className="text-xs font-semibold text-status-approved">Aprovadas</p>
          <p className="mt-1 font-mono text-3xl font-bold text-light-on-surface">{aprovadas}</p>
        </article>
        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
          <p className="text-xs font-semibold text-status-rejected">Recusadas</p>
          <p className="mt-1 font-mono text-3xl font-bold text-light-on-surface">{recusadas}</p>
        </article>
      </section>

      {erroAcao ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl border border-light-error bg-light-error-container px-4 py-3 text-sm text-light-on-error-container"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{erroAcao}</span>
          </div>
          <button type="button" onClick={() => setErroAcao(null)} aria-label="Fechar aviso">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Barra de busca e filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar atleta por nome..."
            className="min-h-[42px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest py-2 pl-9 pr-3 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Status">
          {(
            [
              ['todas', `Todas (${total})`],
              ['pendente', `Pendentes (${pendentes})`],
              ['aprovada', `Aprovadas (${aprovadas})`],
              ['recusada', `Recusadas (${recusadas})`],
            ] as const
          ).map(([valor, rotulo]) => {
            const ativo = filtroStatus === valor;
            return (
              <button
                key={valor}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => setFiltroStatus(valor)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  ativo
                    ? 'bg-brand-black text-white'
                    : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {rotulo}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-light-surface-container-high bg-light-surface-container-low text-xs font-semibold text-light-on-surface-variant">
              <th className="px-4 py-3">Foto</th>
              <th className="px-4 py-3">Atleta</th>
              <th className="px-4 py-3">Academia</th>
              <th className="px-4 py-3">Faixa</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Data da inscrição</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-surface-container-high">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-light-on-surface-variant">
                  Nenhuma inscrição encontrada para o filtro selecionado.
                </td>
              </tr>
            ) : (
              filtrados.map((item) => (
                <tr key={item.id} className="hover:bg-light-surface-container-low/50">
                  <td className="px-4 py-3">
                    <img
                      src={item.fotoUrl}
                      alt={`Foto de ${item.nome}`}
                      className="h-10 w-10 rounded-full border border-light-outline-variant bg-light-surface-container object-cover"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-light-on-surface">{item.nome}</span>
                      {item.ehMenor ? (
                        <span className="rounded-full bg-light-surface-container px-2 py-0.5 text-[11px] font-semibold text-light-on-surface-variant">
                          Menor
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-light-on-surface-variant">{item.academia}</td>
                  <td className="px-4 py-3">
                    <BadgeFaixa faixa={item.faixa} />
                  </td>
                  <td className="px-4 py-3">
                    <BadgeStatus status={item.status} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-light-on-surface-variant">
                    {item.criadaEmBr}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {item.status !== 'aprovada' ? (
                        <button
                          type="button"
                          disabled={pendente}
                          onClick={() => aprovarRapido(item.id)}
                          className="rounded-lg border border-status-approved/30 bg-status-approved-bg px-2.5 py-1 text-xs font-semibold text-status-approved-fg hover:opacity-90 disabled:opacity-50"
                        >
                          Aprovar
                        </button>
                      ) : null}
                      {item.status !== 'recusada' ? (
                        <button
                          type="button"
                          disabled={pendente}
                          onClick={() => {
                            setModalRecusaId(item.id);
                            setMotivoRecusa('');
                          }}
                          className="rounded-lg border border-status-rejected/30 bg-status-rejected-bg px-2.5 py-1 text-xs font-semibold text-status-rejected-fg hover:opacity-90 disabled:opacity-50"
                        >
                          Recusar
                        </button>
                      ) : null}
                      <Link
                        href={`/admin/inscricoes/${item.id}`}
                        className="inline-flex items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-semibold text-light-primary hover:underline"
                      >
                        <span>Detalhes</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Recusa */}
      {modalRecusaId ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-recusa-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
            <div className="flex items-center justify-between">
              <h2 id="modal-recusa-titulo" className="font-display text-lg font-bold">
                Recusar inscrição
              </h2>
              <button
                type="button"
                onClick={() => setModalRecusaId(null)}
                aria-label="Fechar modal"
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-light-on-surface">
                Motivo da recusa (visível ao atleta na consulta) *
              </span>
              <textarea
                rows={3}
                value={motivoRecusa}
                onChange={(e) => setMotivoRecusa(e.target.value)}
                placeholder="Ex.: Foto escura e fora de foco. Envie uma nova inscrição com foto nítida do rosto."
                className="w-full rounded-lg border border-light-outline-variant p-3 text-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalRecusaId(null)}
                className="rounded-lg border border-light-outline-variant px-4 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pendente || !motivoRecusa.trim()}
                onClick={confirmarRecusa}
                className="rounded-lg bg-light-primary px-4 py-2 text-xs font-semibold text-light-on-primary hover:bg-light-primary-container disabled:opacity-50"
              >
                Confirmar recusa
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
