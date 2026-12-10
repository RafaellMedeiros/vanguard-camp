'use client';

import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useActionState, useRef, useState } from 'react';
import { BadgeStatus } from '@/components/badges';
import { MarcaVanguard } from '@/components/marca-vanguard';
import { FAIXAS_INFO } from '@/lib/formatadores';
import { enviarInscricaoAction, type EstadoAcaoInscricao } from './actions';

export interface CampeonatoPublicoView {
  nome: string;
  dataEventoIso: string;
  dataEventoBr: string;
  prazoInscricaoBr: string;
  termoVersao: string;
  termoTexto: string;
}

function calcularIdadeNaData(nascimentoBrOuIso: string, referenciaIso: string): number | null {
  let ano: number;
  let mes: number;
  let dia: number;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nascimentoBrOuIso.trim());
  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(nascimentoBrOuIso.trim());

  if (isoMatch) {
    ano = Number(isoMatch[1]);
    mes = Number(isoMatch[2]);
    dia = Number(isoMatch[3]);
  } else if (brMatch) {
    dia = Number(brMatch[1]);
    mes = Number(brMatch[2]);
    ano = Number(brMatch[3]);
  } else {
    return null;
  }

  const refMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(referenciaIso);
  if (!refMatch) return null;
  const refAno = Number(refMatch[1]);
  const refMes = Number(refMatch[2]);
  const refDia = Number(refMatch[3]);

  const checagem = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    checagem.getUTCFullYear() !== ano ||
    checagem.getUTCMonth() !== mes - 1 ||
    checagem.getUTCDate() !== dia
  ) {
    return null;
  }

  let idade = refAno - ano;
  if (refMes < mes || (refMes === mes && refDia < dia)) {
    idade -= 1;
  }
  return idade;
}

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

const ESTADO_INICIAL: EstadoAcaoInscricao = { ok: false };

export function FormularioInscricao({ campeonato }: { campeonato: CampeonatoPublicoView }) {
  const [estado, acao, enviando] = useActionState(enviarInscricaoAction, ESTADO_INICIAL);
  const [reiniciado, setReiniciado] = useState(false);

  const [telefone, setTelefone] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [sexo, setSexo] = useState<'masculino' | 'feminino'>('masculino');
  const [faixa, setFaixa] = useState<string>('branca');
  const [academiaModo, setAcademiaModo] = useState<'vanguard' | 'outra'>('vanguard');
  const [respTelefone, setRespTelefone] = useState('');
  const [respParentesco, setRespParentesco] = useState<'pai' | 'mae' | 'outro'>('pai');
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoNome, setFotoNome] = useState<string | null>(null);

  const inputFotoRef = useRef<HTMLInputElement>(null);

  const idadeNoEvento = calcularIdadeNaData(nascimento, campeonato.dataEventoIso);
  const ehMenor = idadeNoEvento !== null && idadeNoEvento < 18;

  function aoSelecionarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setFotoNome(arquivo.name);
    const url = URL.createObjectURL(arquivo);
    setFotoPreview((anterior) => {
      if (anterior) URL.revokeObjectURL(anterior);
      return url;
    });
  }

  function fazerNovaInscricao() {
    setReiniciado(true);
    setTelefone('');
    setNascimento('');
    setSexo('masculino');
    setFaixa('branca');
    setAcademiaModo('vanguard');
    setRespTelefone('');
    setRespParentesco('pai');
    setFotoPreview((anterior) => {
      if (anterior) URL.revokeObjectURL(anterior);
      return null;
    });
    setFotoNome(null);
  }

  // Tela 2: Confirmação pós-envio (Status: Pendente)
  if (estado.ok && !reiniciado) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-light-surface">
        <header className="border-b border-light-outline-variant bg-light-surface-container-lowest px-4 py-3">
          <div className="flex items-center justify-center">
            <MarcaVanguard />
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-center gap-6 px-4 py-8">
          <article className="flex flex-col items-center gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-pending-bg text-status-pending">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-light-on-surface">
              Inscrição recebida!
            </h1>
            <BadgeStatus status="pendente" />
            <p className="text-sm text-light-on-surface-variant">
              Sua ficha foi enviada para o{' '}
              <strong className="font-semibold text-light-on-surface">{campeonato.nome}</strong> e
              aguarda aprovação manual da organização.
            </p>
          </article>

          <article className="flex flex-col gap-2 rounded-xl border border-light-surface-container-high bg-light-surface-container-low p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-light-on-surface">
              <Info className="h-4 w-4 text-light-primary" aria-hidden="true" />
              <h2>Como acompanhar sua inscrição</h2>
            </div>
            <p className="text-sm text-light-on-surface-variant">
              Guarde o <strong>telefone</strong> e a <strong>data de nascimento</strong> informados.
              Você pode consultar a qualquer momento se sua inscrição foi aprovada ou recusada.
            </p>
          </article>

          <div className="flex flex-col gap-3">
            <Link
              href="/consulta"
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-light-primary px-4 py-3 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              <span>Consultar status da inscrição</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={fazerNovaInscricao}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
            >
              Fazer nova inscrição
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Tela 1: Ficha de Inscrição Mobile-First
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-light-surface">
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <MarcaVanguard />
          <Link
            href="/consulta"
            className="inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap px-2 text-xs font-semibold text-light-primary hover:underline"
          >
            <span>Consultar inscrição</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-4 py-4 pb-10">
        {/* Card de destaque do campeonato ativo */}
        <section aria-label="Campeonato ativo">
          <article className="flex flex-col gap-3 rounded-xl bg-brand-black p-4 text-light-on-primary">
            <h1 className="font-display text-2xl font-bold leading-tight text-balance">
              {campeonato.nome}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-inverse-surface px-3 py-1 font-mono text-xs text-light-inverse-on-surface">
                <Calendar className="h-3.5 w-3.5 text-light-inverse-primary" aria-hidden="true" />
                <span>Data do evento: {campeonato.dataEventoBr}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-3 py-1 font-mono text-xs text-light-on-primary">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inscrições até: {campeonato.prazoInscricaoBr}</span>
              </span>
            </div>
          </article>
        </section>

        {/* Banner de erro */}
        {!estado.ok && estado.erro ? (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-xl border border-light-error bg-light-error-container p-4 text-sm text-light-on-error-container"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="font-medium">{estado.erro}</p>
            </div>
            {estado.contatoOrganizacao ? (
              <p className="pl-6 text-xs">
                Contato da organização: <strong>{estado.contatoOrganizacao}</strong>
              </p>
            ) : null}
            {estado.codigo === 'InscricaoDuplicada' ? (
              <div className="pl-6 pt-1">
                <Link
                  href="/consulta"
                  className="inline-flex items-center gap-1 text-xs font-semibold underline"
                >
                  Consultar status da minha inscrição →
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        <form
          action={(fd) => {
            setReiniciado(false);
            acao(fd);
          }}
          className="flex flex-col gap-6"
        >
          {/* Upload de foto */}
          <section aria-labelledby="foto-titulo">
            <article className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-center">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-light-outline-variant bg-light-surface-container">
                {fotoPreview ? (
                  <img
                    src={fotoPreview}
                    alt="Prévia da foto do atleta"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-light-on-surface-variant" aria-hidden="true" />
                )}
              </div>
              <div className="flex flex-col gap-1">
                <h2 id="foto-titulo" className="font-display text-base font-semibold">
                  Foto do atleta *
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  Foto nítida do rosto para identificação • JPG, PNG ou WebP até 5 MB
                </p>
                {fotoNome ? (
                  <p className="text-xs font-medium text-status-approved">{fotoNome}</p>
                ) : null}
              </div>
              <input
                ref={inputFotoRef}
                type="file"
                name="foto"
                accept="image/jpeg,image/png,image/webp"
                onChange={aoSelecionarFoto}
                className="sr-only"
                aria-label="Foto do atleta"
              />
              <button
                type="button"
                onClick={() => inputFotoRef.current?.click()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-sm font-semibold text-light-on-surface transition-colors hover:bg-light-surface-container-low"
              >
                <Camera className="h-4 w-4 text-light-primary" aria-hidden="true" />
                <span>{fotoPreview ? 'Trocar foto' : 'Tirar foto ou escolher imagem'}</span>
              </button>
            </article>
          </section>

          {/* Dados do atleta */}
          <section aria-labelledby="dados-atleta-titulo">
            <article className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
              <h2
                id="dados-atleta-titulo"
                className="font-display text-xl font-bold text-light-on-surface"
              >
                Dados do atleta
              </h2>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">Nome completo *</span>
                <input
                  type="text"
                  name="nome"
                  required
                  placeholder="Ex.: Gabriel Souza Martins"
                  className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">
                  Telefone celular (com DDD) *
                </span>
                <input
                  type="tel"
                  name="telefone"
                  inputMode="numeric"
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  aria-describedby="telefone-hint"
                  className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
                <span id="telefone-hint" className="text-xs text-light-on-surface-variant">
                  Será usado junto com sua data de nascimento para consultar o status
                </span>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">
                  Data de nascimento *
                </span>
                <input
                  type="text"
                  name="nascimento"
                  inputMode="numeric"
                  required
                  value={nascimento}
                  onChange={(e) => setNascimento(mascaraData(e.target.value))}
                  placeholder="DD/MM/AAAA"
                  className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              {/* Sexo */}
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">Sexo *</span>
                <input type="hidden" name="sexo" value={sexo} />
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sexo">
                  {(
                    [
                      ['masculino', 'Masculino'],
                      ['feminino', 'Feminino'],
                    ] as const
                  ).map(([valor, rotulo]) => {
                    const ativo = sexo === valor;
                    return (
                      <button
                        key={valor}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => setSexo(valor)}
                        className={`min-h-[48px] rounded-lg border px-3 text-sm font-semibold transition-colors ${
                          ativo
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {rotulo}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Faixa */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-light-on-surface">Faixa *</span>
                  <span className="text-xs text-light-on-surface-variant">
                    Cinza a Verde: infantis
                  </span>
                </div>
                <input type="hidden" name="faixa" value={faixa} />
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Faixa">
                  {FAIXAS_INFO.map((item) => {
                    const ativa = faixa === item.valor;
                    return (
                      <button
                        key={item.valor}
                        type="button"
                        aria-pressed={ativa}
                        onClick={() => setFaixa(item.valor)}
                        className={`flex min-h-[56px] flex-col items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                          ativa
                            ? 'border-2 border-light-primary bg-light-surface-container-low text-light-on-surface'
                            : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        <span
                          className={`inline-flex h-3 w-10 shrink-0 overflow-hidden rounded-[3px] border ${
                            item.bordaClara ? 'border-light-outline' : 'border-black/15'
                          }`}
                          aria-hidden="true"
                        >
                          <span className="h-full flex-1" style={{ backgroundColor: item.corHex }} />
                          <span className="h-full w-2.5 bg-brand-black" />
                        </span>
                        <span>{item.rotulo}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Peso */}
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">
                  Peso atual (kg) *
                </span>
                <div className="relative">
                  <input
                    type="text"
                    name="peso"
                    inputMode="decimal"
                    required
                    placeholder="76,5"
                    className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 pr-12 font-mono text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-sm font-medium text-light-on-surface-variant">
                    kg
                  </span>
                </div>
              </label>

              {/* Academia / Equipe */}
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-light-on-surface">
                  Academia / Equipe *
                </span>
                <input type="hidden" name="academiaModo" value={academiaModo} />
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Academia">
                  <button
                    type="button"
                    aria-pressed={academiaModo === 'vanguard'}
                    onClick={() => setAcademiaModo('vanguard')}
                    className={`min-h-[48px] rounded-full border px-3 text-sm font-semibold transition-colors ${
                      academiaModo === 'vanguard'
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Vanguard
                  </button>
                  <button
                    type="button"
                    aria-pressed={academiaModo === 'outra'}
                    onClick={() => setAcademiaModo('outra')}
                    className={`min-h-[48px] rounded-full border px-3 text-sm font-semibold transition-colors ${
                      academiaModo === 'outra'
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    Outra academia
                  </button>
                </div>
                {academiaModo === 'outra' ? (
                  <input
                    type="text"
                    name="academiaOutra"
                    required
                    placeholder="Nome da academia ou equipe"
                    className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                ) : null}
              </div>

              {/* E-mail opcional */}
              <label className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-light-on-surface">
                  E-mail{' '}
                  <span className="font-normal text-light-on-surface-variant">(opcional)</span>
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder="atleta@exemplo.com"
                  className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-base text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </article>
          </section>

          {/* Seção condicional: Responsável Legal (menor de 18 na data do evento) */}
          {ehMenor ? (
            <section aria-labelledby="responsavel-titulo">
              <article className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-variant/25 p-4">
                <div className="flex items-start gap-2.5 rounded-lg bg-light-surface-variant/60 p-3 text-xs font-medium text-light-on-surface">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-light-primary"
                    aria-hidden="true"
                  />
                  <span>
                    Atleta menor de 18 anos na data do evento ({campeonato.dataEventoBr}) — informe
                    os dados do responsável legal.
                  </span>
                </div>

                <h2
                  id="responsavel-titulo"
                  className="font-display text-lg font-bold text-light-on-surface"
                >
                  Responsável legal
                </h2>

                <label className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Nome completo do responsável *
                  </span>
                  <input
                    type="text"
                    name="responsavelNome"
                    required
                    placeholder="Ex.: Marcos Martins"
                    className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-base text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Telefone do responsável (com DDD) *
                  </span>
                  <input
                    type="tel"
                    name="responsavelTelefone"
                    inputMode="numeric"
                    required
                    value={respTelefone}
                    onChange={(e) => setRespTelefone(mascaraTelefone(e.target.value))}
                    placeholder="(11) 98888-1234"
                    className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-base text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-semibold text-light-on-surface">Parentesco *</span>
                  <input type="hidden" name="responsavelParentesco" value={respParentesco} />
                  <div className="grid grid-cols-3 gap-2" role="group" aria-label="Parentesco">
                    {(
                      [
                        ['pai', 'Pai'],
                        ['mae', 'Mãe'],
                        ['outro', 'Outro'],
                      ] as const
                    ).map(([valor, rotulo]) => {
                      const ativo = respParentesco === valor;
                      return (
                        <button
                          key={valor}
                          type="button"
                          aria-pressed={ativo}
                          onClick={() => setRespParentesco(valor)}
                          className={`min-h-[48px] rounded-lg border px-2 text-sm font-semibold transition-colors ${
                            ativo
                              ? 'border-light-primary bg-light-primary text-light-on-primary'
                              : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          {rotulo}
                        </button>
                      );
                    })}
                  </div>
                  {respParentesco === 'outro' ? (
                    <input
                      type="text"
                      name="responsavelDescricaoParentesco"
                      required
                      placeholder="Qual parentesco? Ex.: Avó, Tio, Tutor"
                      className="min-h-[48px] w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-base text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  ) : null}
                </div>
              </article>
            </section>
          ) : null}

          {/* Termo de uso de dados (LGPD) */}
          <section aria-labelledby="lgpd-titulo">
            <article className="flex flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 id="lgpd-titulo" className="font-display text-base font-bold">
                  Termo de uso de dados (LGPD)
                </h2>
                <span className="rounded-full bg-light-surface-container px-2.5 py-0.5 font-mono text-[11px] font-medium text-light-on-surface-variant">
                  Versão {campeonato.termoVersao}
                </span>
              </div>

              <div className="max-h-36 overflow-y-auto rounded-lg border border-light-surface-container-high bg-light-surface-container-low p-3 text-xs leading-relaxed text-light-on-surface-variant">
                {campeonato.termoTexto}
              </div>

              <label className="flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  name="aceiteTermo"
                  required
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="text-xs leading-relaxed text-light-on-surface">
                  {ehMenor
                    ? 'Na qualidade de responsável legal informado acima, li e aceito o termo de uso de dados pessoais para organização do campeonato.'
                    : 'Li e aceito o termo de uso de dados pessoais para organização do campeonato.'}
                </span>
              </label>
            </article>
          </section>

          <button
            type="submit"
            disabled={enviando}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-lg bg-light-primary px-4 py-3 text-base font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60"
          >
            {enviando ? 'Enviando inscrição...' : 'Enviar inscrição'}
          </button>
        </form>
      </main>
    </div>
  );
}
