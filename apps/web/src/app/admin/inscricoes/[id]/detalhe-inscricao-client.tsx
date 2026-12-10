'use client';

import type { StatusInscricaoValor } from '@vanguard-camp/domain';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Trash2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useActionState, useRef, useState, useTransition } from 'react';
import { BadgeStatus } from '@/components/badges';
import { FAIXAS_INFO } from '@/lib/formatadores';
import {
  aprovarInscricaoAction,
  editarInscricaoAction,
  excluirInscricaoAction,
  recusarInscricaoAction,
  voltarParaPendenteAction,
  type ResultadoAcaoAdmin,
} from '../actions';

export interface DetalheInscricaoView {
  id: string;
  nome: string;
  telefone: string;
  nascimentoBr: string;
  sexo: 'masculino' | 'feminino';
  faixa: string;
  pesoBr: string;
  academia: string;
  email: string;
  fotoUrl: string;
  status: StatusInscricaoValor;
  motivoRecusa?: string;
  ehMenor: boolean;
  responsavel?: {
    nome: string;
    telefone: string;
    parentesco: 'pai' | 'mae' | 'outro';
    descricaoParentesco?: string;
  };
  consentimentoVersao: string;
  consentimentoEmBr: string;
  aceitoPeloResponsavel: boolean;
  criadaEmBr: string;
  alteradaEmBr: string;
  alteradaPor?: string;
}

const ESTADO_INICIAL: ResultadoAcaoAdmin = { ok: false };

export function DetalheInscricaoClient({ dados }: { dados: DetalheInscricaoView }) {
  const editarComId = editarInscricaoAction.bind(null, dados.id);
  const [estadoEdicao, acaoEdicao, salvando] = useActionState(editarComId, ESTADO_INICIAL);

  const [feedbackStatus, setFeedbackStatus] = useState<ResultadoAcaoAdmin | null>(null);
  const [pendenteStatus, iniciarTransicao] = useTransition();

  const [modalRecusa, setModalRecusa] = useState(false);
  const [motivoRecusa, setMotivoRecusa] = useState(dados.motivoRecusa ?? '');
  const [modalExclusao, setModalExclusao] = useState(false);
  const [parentesco, setParentesco] = useState<'pai' | 'mae' | 'outro'>(
    dados.responsavel?.parentesco ?? 'pai',
  );
  const [fotoPreview, setFotoPreview] = useState<string>(dados.fotoUrl);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  function aoTrocarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setFotoPreview(URL.createObjectURL(arquivo));
  }

  function aprovar() {
    setFeedbackStatus(null);
    iniciarTransicao(async () => {
      setFeedbackStatus(await aprovarInscricaoAction(dados.id));
    });
  }

  function voltarPendente() {
    setFeedbackStatus(null);
    iniciarTransicao(async () => {
      setFeedbackStatus(await voltarParaPendenteAction(dados.id));
    });
  }

  function confirmarRecusa() {
    setFeedbackStatus(null);
    iniciarTransicao(async () => {
      const res = await recusarInscricaoAction(dados.id, motivoRecusa);
      setFeedbackStatus(res);
      if (res.ok) setModalRecusa(false);
    });
  }

  function confirmarExclusao() {
    setFeedbackStatus(null);
    iniciarTransicao(async () => {
      const res = await excluirInscricaoAction(dados.id);
      if (res && !res.ok) {
        setFeedbackStatus(res);
        setModalExclusao(false);
      }
    });
  }

  const aviso =
    feedbackStatus?.mensagem
      ? feedbackStatus
      : estadoEdicao.mensagem
        ? estadoEdicao
        : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Voltar + Cabeçalho */}
      <div className="flex flex-col gap-3">
        <Link
          href="/admin"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-light-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Voltar para lista de inscrições</span>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-light-on-surface sm:text-3xl">
              {dados.nome}
            </h1>
            {dados.ehMenor ? (
              <span className="rounded-full bg-light-surface-container px-2.5 py-0.5 text-xs font-semibold text-light-on-surface-variant">
                Menor na data do evento
              </span>
            ) : null}
            <BadgeStatus status={dados.status} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={pendenteStatus || dados.status === 'aprovada'}
              onClick={aprovar}
              className="rounded-lg bg-light-primary px-4 py-2 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-50"
            >
              Aprovar inscrição
            </button>
            <button
              type="button"
              disabled={pendenteStatus}
              onClick={() => setModalRecusa(true)}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-xs font-semibold text-light-primary hover:bg-light-surface-container-low disabled:opacity-50"
            >
              Recusar inscrição
            </button>
            <button
              type="button"
              disabled={pendenteStatus || dados.status === 'pendente'}
              onClick={voltarPendente}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
            >
              Voltar para pendente
            </button>
          </div>
        </div>
      </div>

      {/* Feedback de ação */}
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

      {/* Motivo da recusa atual */}
      {dados.status === 'recusada' && dados.motivoRecusa ? (
        <div className="rounded-xl border border-status-rejected/30 bg-status-rejected-bg/60 p-4 text-sm text-status-rejected-fg">
          <p className="font-semibold">Motivo da recusa atual:</p>
          <p className="mt-1">{dados.motivoRecusa}</p>
        </div>
      ) : null}

      {/* Formulário principal (2 colunas no desktop) */}
      <form action={acaoEdicao} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Coluna esquerda: Foto + Auditoria LGPD */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <article className="flex flex-col items-center gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
            <img
              src={fotoPreview}
              alt={`Foto de ${dados.nome}`}
              className="h-48 w-48 rounded-xl border border-light-outline-variant bg-light-surface-container object-cover"
            />
            <input
              ref={inputFotoRef}
              type="file"
              name="foto"
              accept="image/jpeg,image/png,image/webp"
              onChange={aoTrocarFoto}
              className="sr-only"
              aria-label="Trocar foto do atleta"
            />
            <button
              type="button"
              onClick={() => inputFotoRef.current?.click()}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low"
            >
              <Camera className="h-4 w-4 text-light-primary" aria-hidden="true" />
              <span>Trocar foto (JPG/PNG/WebP até 5 MB)</span>
            </button>
          </article>

          <article className="flex flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-xs">
            <h2 className="font-display text-sm font-bold text-light-on-surface">
              Controle e Auditoria LGPD
            </h2>
            <div className="flex flex-col gap-0.5">
              <span className="text-light-on-surface-variant">Termo aceito</span>
              <span className="font-mono font-medium text-light-on-surface">
                Versão {dados.consentimentoVersao} em {dados.consentimentoEmBr}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-light-on-surface-variant">Origem do aceite</span>
              <span className="font-medium text-light-on-surface">
                {dados.aceitoPeloResponsavel
                  ? 'Aceito pelo responsável legal'
                  : 'Aceito pelo próprio atleta'}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-light-on-surface-variant">Criada em</span>
              <span className="font-mono text-light-on-surface">{dados.criadaEmBr}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-light-on-surface-variant">Última alteração</span>
              <span className="font-mono text-light-on-surface">
                {dados.alteradaEmBr}
                {dados.alteradaPor ? ` por ${dados.alteradaPor}` : ''}
              </span>
            </div>
          </article>
        </div>

        {/* Coluna direita: Dados editáveis */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <article className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
            <h2 className="font-display text-lg font-bold text-light-on-surface">
              Dados do Atleta
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-light-on-surface">Nome completo</span>
                <input
                  type="text"
                  name="nome"
                  defaultValue={dados.nome}
                  required
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Telefone com DDD
                </span>
                <input
                  type="tel"
                  name="telefone"
                  defaultValue={dados.telefone}
                  required
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Data de nascimento
                </span>
                <input
                  type="text"
                  name="nascimento"
                  defaultValue={dados.nascimentoBr}
                  required
                  placeholder="DD/MM/AAAA"
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Sexo</span>
                <select
                  name="sexo"
                  defaultValue={dados.sexo}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Faixa</span>
                <select
                  name="faixa"
                  defaultValue={dados.faixa}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  {FAIXAS_INFO.map((f) => (
                    <option key={f.valor} value={f.valor}>
                      {f.rotulo}
                      {f.infantil ? ' (Infantil)' : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Peso atual (kg)
                </span>
                <input
                  type="text"
                  name="peso"
                  defaultValue={dados.pesoBr}
                  required
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Academia / Equipe
                </span>
                <input
                  type="text"
                  name="academia"
                  defaultValue={dados.academia}
                  required
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-light-on-surface">
                  E-mail (opcional)
                </span>
                <input
                  type="email"
                  name="email"
                  defaultValue={dados.email}
                  placeholder="Não informado"
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <hr className="border-light-surface-container-high" />

            <h2 className="font-display text-lg font-bold text-light-on-surface">
              Dados do Responsável Legal
              {!dados.ehMenor ? (
                <span className="ml-2 text-xs font-normal text-light-on-surface-variant">
                  (obrigatório apenas para menores de 18 anos na data do evento)
                </span>
              ) : null}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-semibold text-light-on-surface">
                  Nome completo do responsável
                </span>
                <input
                  type="text"
                  name="responsavelNome"
                  defaultValue={dados.responsavel?.nome ?? ''}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">
                  Telefone do responsável
                </span>
                <input
                  type="tel"
                  name="responsavelTelefone"
                  defaultValue={dados.responsavel?.telefone ?? ''}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 font-mono text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Parentesco</span>
                <select
                  name="responsavelParentesco"
                  value={parentesco}
                  onChange={(e) => setParentesco(e.target.value as 'pai' | 'mae' | 'outro')}
                  className="min-h-[42px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="pai">Pai</option>
                  <option value="mae">Mãe</option>
                  <option value="outro">Outro</option>
                </select>
              </label>

              {parentesco === 'outro' ? (
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-semibold text-light-on-surface">
                    Descrição do parentesco
                  </span>
                  <input
                    type="text"
                    name="responsavelDescricaoParentesco"
                    defaultValue={dados.responsavel?.descricaoParentesco ?? ''}
                    placeholder="Ex.: Avó, Tio, Tutor"
                    className="min-h-[42px] rounded-lg border border-light-outline-variant px-3 py-2 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              ) : null}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-light-primary px-6 py-2.5 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60"
              >
                {salvando ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </article>
        </div>
      </form>

      {/* Zona de exclusão definitiva */}
      <article className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-light-error/40 bg-light-error-container/20 p-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-sm font-bold text-light-error">
            Excluir inscrição definitivamente
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Remove permanentemente os dados pessoais e a foto deste atleta (para solicitações LGPD
            ou inscrições de teste/spam). Apenas o registro anônimo da exclusão permanece no log.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalExclusao(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-light-error px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Excluir inscrição</span>
        </button>
      </article>

      {/* Modal Recusar */}
      {modalRecusa ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detalhe-modal-recusa"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
            <div className="flex items-center justify-between">
              <h2 id="detalhe-modal-recusa" className="font-display text-lg font-bold">
                Recusar inscrição
              </h2>
              <button
                type="button"
                onClick={() => setModalRecusa(false)}
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold">
                Motivo da recusa (visível ao atleta na consulta) *
              </span>
              <textarea
                rows={3}
                value={motivoRecusa}
                onChange={(e) => setMotivoRecusa(e.target.value)}
                placeholder="Ex.: Foto escura e fora de foco. Envie uma nova inscrição com foto nítida do rosto."
                className="w-full rounded-lg border border-light-outline-variant p-3 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalRecusa(false)}
                className="rounded-lg border border-light-outline-variant px-4 py-2 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pendenteStatus || !motivoRecusa.trim()}
                onClick={confirmarRecusa}
                className="rounded-lg bg-light-primary px-4 py-2 text-xs font-semibold text-light-on-primary disabled:opacity-50"
              >
                Confirmar recusa
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Modal Excluir */}
      {modalExclusao ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detalhe-modal-exclusao"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-light-error/40 bg-light-surface-container-lowest p-6">
            <div className="flex items-center justify-between">
              <h2
                id="detalhe-modal-exclusao"
                className="font-display text-lg font-bold text-light-error"
              >
                Confirmar exclusão definitiva
              </h2>
              <button
                type="button"
                onClick={() => setModalExclusao(false)}
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-light-on-surface-variant">
              Esta ação é irreversível. Todos os dados pessoais e a foto do atleta serão removidos
              permanentemente do sistema.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalExclusao(false)}
                className="rounded-lg border border-light-outline-variant px-4 py-2 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={pendenteStatus}
                onClick={confirmarExclusao}
                className="rounded-lg bg-light-error px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Sim, excluir dados e foto
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
