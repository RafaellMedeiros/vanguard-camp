import { CalendarX2, Headset, Trophy } from 'lucide-react';
import Link from 'next/link';
import { MarcaVanguard } from '@/components/marca-vanguard';
import { obterContainer } from '@/lib/container';
import { formatarDataBr, formatarDataHoraBr } from '@/lib/formatadores';
import { FormularioInscricao } from './formulario-inscricao';

export const dynamic = 'force-dynamic';

export default async function InscricaoPage() {
  const { campeonatos, clock } = obterContainer();
  const campeonato = await campeonatos.obterAtivo();

  // Estado B: Sem campeonato ativo
  if (!campeonato) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col justify-center px-4 py-8">
        <article className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
          <header className="border-b border-light-surface-container-high pb-4">
            <MarcaVanguard tamanho="sm" />
          </header>
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-light-surface-container text-light-on-surface-variant">
              <Trophy className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-light-on-surface">
              Nenhum campeonato com inscrições abertas
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              No momento não há campeonatos ativos para inscrição. Acompanhe os avisos da Vanguard
              para o próximo evento.
            </p>
          </div>
        </article>
      </div>
    );
  }

  // Estado A: Inscrições encerradas
  if (!campeonato.inscricoesAbertas(clock.agora())) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col justify-center px-4 py-8">
        <article className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
          <header className="flex flex-col gap-2 border-b border-light-surface-container-high pb-4">
            <MarcaVanguard tamanho="sm" />
            <p className="font-display text-sm font-semibold text-light-primary">
              {campeonato.nome}
            </p>
          </header>

          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-light-surface-variant text-light-primary">
              <CalendarX2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-light-on-surface">
              Inscrições encerradas
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              O prazo para novas inscrições neste campeonato terminou em{' '}
              <span className="font-mono font-medium">
                {formatarDataHoraBr(campeonato.prazoInscricao)}
              </span>
              .
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-light-surface-container-high bg-light-surface-container-low p-3 text-xs text-light-on-surface">
            <Headset className="mt-0.5 h-4 w-4 shrink-0 text-light-on-surface-variant" />
            <p>
              Dúvidas? Fale com a organização: <strong>{campeonato.contatoOrganizacao}</strong>
            </p>
          </div>

          <Link
            href="/consulta"
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-lg bg-light-primary px-4 py-3 text-center text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            Já me inscrevi — Consultar meu status
          </Link>
        </article>
      </div>
    );
  }

  return (
    <FormularioInscricao
      campeonato={{
        nome: campeonato.nome,
        dataEventoIso: campeonato.dataEvento.iso,
        dataEventoBr: formatarDataBr(campeonato.dataEvento.iso),
        prazoInscricaoBr: formatarDataHoraBr(campeonato.prazoInscricao),
        termoVersao: campeonato.termo.versao,
        termoTexto: campeonato.termo.texto,
      }}
    />
  );
}
