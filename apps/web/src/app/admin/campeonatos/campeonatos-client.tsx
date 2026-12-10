'use client';

import { AlertTriangle, CheckCircle2, Info, Plus } from 'lucide-react';
import { useActionState, useState, useTransition } from 'react';
import {
  ativarCampeonatoAction,
  salvarCampeonatoAction,
  type ResultadoAcaoCampeonato,
} from './actions';

export interface CampeonatoAdminView {
  id: string;
  nome: string;
  dataEventoBr: string;
  prazoInscricaoBr: string;
  prazoDatetimeLocal: string;
  contatoOrganizacao: string;
  termoVersao: string;
  termoTexto: string;
  ativo: boolean;
  inscricoesAbertas: boolean;
}

interface CampeonatosClientProps {
  lista: CampeonatoAdminView[];
  termoPadrao: { versao: string; texto: string };
}

const ESTADO_INICIAL: ResultadoAcaoCampeonato = { ok: false };

export function CampeonatosClient({ lista, termoPadrao }: CampeonatosClientProps) {
  const inicialSelecionado = lista.find((c) => c.ativo)?.id ?? lista[0]?.id ?? 'novo';
  const [selecionadoId, setSelecionadoId] = useState<string>(inicialSelecionado);
  const [estadoForm, acaoForm, salvando] = useActionState(salvarCampeonatoAction, ESTADO_INICIAL);
  const [avisoAtivar, setAvisoAtivar] = useState<ResultadoAcaoCampeonato | null>(null);
  const [ativando, iniciarAtivacao] = useTransition();

  const atual =
    selecionadoId === 'novo' ? undefined : lista.find((c) => c.id === selecionadoId);

  function tornarAtivo(id: string) {
    setAvisoAtivar(null);
    iniciarAtivacao(async () => {
      const res = await ativarCampeonatoAction(id);
      setAvisoAtivar(res);
    });
  }

  const aviso =
    avisoAtivar?.mensagem ? avisoAtivar : estadoForm.mensagem ? estadoForm : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Coluna esquerda: lista de campeonatos */}
      <section className="flex flex-col gap-4 lg:col-span-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-3xl font-bold text-light-on-surface">Campeonatos</h1>
          <button
            type="button"
            onClick={() => {
              setSelecionadoId('novo');
              setAvisoAtivar(null);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-light-primary px-3.5 py-2 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Novo campeonato</span>
          </button>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-light-surface-container-high bg-light-surface-container-low p-3.5 text-xs text-light-on-surface-variant">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-light-primary" aria-hidden="true" />
          <p>
            Apenas um campeonato fica ativo por vez. Os links públicos{' '}
            <code className="font-mono font-semibold text-light-primary">/inscricao</code> e{' '}
            <code className="font-mono font-semibold text-light-primary">/consulta</code> sempre
            apontam para o campeonato ativo.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {lista.length === 0 ? (
            <p className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-center text-sm text-light-on-surface-variant">
              Nenhum campeonato cadastrado ainda. Crie o primeiro ao lado.
            </p>
          ) : (
            lista.map((c) => {
              const selecionado = selecionadoId === c.id;
              return (
                <article
                  key={c.id}
                  className={`flex flex-col gap-3 rounded-xl border p-4 transition-colors ${
                    c.ativo
                      ? 'border-light-primary bg-light-surface-container-lowest ring-1 ring-light-primary/20'
                      : selecionado
                        ? 'border-light-outline bg-light-surface-container-lowest'
                        : 'border-light-outline-variant bg-light-surface-container-lowest'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {c.ativo ? (
                      <>
                        <span className="rounded-full bg-light-primary px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                          Ativo
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            c.inscricoesAbertas
                              ? 'bg-status-approved-bg text-status-approved-fg'
                              : 'bg-status-rejected-bg text-status-rejected-fg'
                          }`}
                        >
                          {c.inscricoesAbertas ? 'Inscrições abertas' : 'Inscrições encerradas'}
                        </span>
                      </>
                    ) : (
                      <span className="rounded-full bg-light-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-light-on-surface-variant">
                        Inativo
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-base font-bold text-light-on-surface">
                      {c.nome}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-light-on-surface-variant">
                      Data do evento: {c.dataEventoBr}
                    </p>
                    <p className="font-mono text-xs text-light-on-surface-variant">
                      Prazo de inscrição: {c.prazoInscricaoBr}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelecionadoId(c.id);
                        setAvisoAtivar(null);
                      }}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      {c.ativo ? 'Editar configurações' : 'Editar'}
                    </button>
                    {!c.ativo ? (
                      <button
                        type="button"
                        disabled={ativando}
                        onClick={() => tornarAtivo(c.id)}
                        className="rounded-lg border border-light-primary/30 bg-light-surface-variant/40 px-3 py-1.5 text-xs font-semibold text-light-primary hover:bg-light-surface-variant/70 disabled:opacity-50"
                      >
                        Tornar ativo
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Coluna direita: formulário de criação/edição */}
      <section className="lg:col-span-7">
        <article className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
          <h2 className="font-display text-xl font-bold text-light-on-surface">
            {atual ? 'Configurações do campeonato' : 'Novo campeonato'}
          </h2>

          {aviso ? (
            <div
              role={aviso.ok ? 'status' : 'alert'}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                aviso.ok
                  ? 'border-status-approved/30 bg-status-approved-bg text-status-approved-fg'
                  : 'border-light-error bg-light-error-container text-light-on-error-container'
              }`}
            >
              {aviso.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{aviso.mensagem}</span>
            </div>
          ) : null}

          <form key={selecionadoId} action={acaoForm} className="flex flex-col gap-5">
            {atual ? <input type="hidden" name="id" value={atual.id} /> : null}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface">
                Nome do campeonato *
              </span>
              <input
                type="text"
                name="nome"
                required
                defaultValue={atual?.nome ?? ''}
                placeholder="Ex.: 1º Campeonato Vanguard de Jiu-Jitsu"
                className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Data do evento (DD/MM/AAAA) *
                </span>
                <input
                  type="text"
                  name="dataEvento"
                  required
                  defaultValue={atual?.dataEventoBr ?? ''}
                  placeholder="15/03/2027"
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <span className="text-[11px] text-light-on-surface-variant">
                  Usada para calcular se o atleta terá menos de 18 anos no dia do campeonato.
                </span>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Prazo limite de inscrição *
                </span>
                <input
                  type="datetime-local"
                  name="prazoInscricao"
                  required
                  defaultValue={atual?.prazoDatetimeLocal ?? ''}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <span className="text-[11px] text-light-on-surface-variant">
                  Após esse horário, o formulário público /inscricao fecha automaticamente.
                </span>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-light-on-surface">
                Contato da organização *
              </span>
              <input
                type="text"
                name="contatoOrganizacao"
                required
                defaultValue={atual?.contatoOrganizacao ?? ''}
                placeholder="WhatsApp Secretaria Vanguard: (11) 98888-7777"
                className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
              <span className="text-[11px] text-light-on-surface-variant">
                Exibido aos atletas na consulta e em avisos de erro.
              </span>
            </label>

            {/* Termo de Consentimento (LGPD) */}
            <div className="flex flex-col gap-3 rounded-xl border border-light-surface-container-high bg-light-surface-container-low p-4">
              <h3 className="font-display text-sm font-bold text-light-on-surface">
                Termo de Consentimento (LGPD)
              </h3>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Versão do termo *
                </span>
                <input
                  type="text"
                  name="termoVersao"
                  required
                  defaultValue={atual?.termoVersao ?? termoPadrao.versao}
                  placeholder="1.0"
                  className="min-h-[40px] max-w-[180px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Texto do termo de uso de dados *
                </span>
                <textarea
                  name="termoTexto"
                  required
                  rows={5}
                  defaultValue={atual?.termoTexto ?? termoPadrao.texto}
                  className="w-full rounded-lg border border-light-outline-variant bg-white p-3 text-xs leading-relaxed text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="flex items-start gap-2 rounded-lg border border-status-pending/30 bg-status-pending-bg/70 p-3 text-xs text-status-pending-fg">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Sempre que alterar o texto do termo, informe também um novo identificador de
                  versão para preservar o histórico dos aceites anteriores.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-light-primary px-6 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60"
              >
                {salvando ? 'Salvando...' : 'Salvar campeonato'}
              </button>
            </div>
          </form>
        </article>
      </section>
    </div>
  );
}
