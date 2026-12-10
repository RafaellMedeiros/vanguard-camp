import type { StatusInscricaoValor } from '@vanguard-camp/domain';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { obterFaixaInfo, STATUS_INFO } from '@/lib/formatadores';

export function BadgeStatus({ status }: { status: string }) {
  const chave = (
    status === 'aprovada' || status === 'recusada' ? status : 'pendente'
  ) as StatusInscricaoValor;
  const info = STATUS_INFO[chave];
  const Icone = chave === 'aprovada' ? CheckCircle2 : chave === 'recusada' ? XCircle : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.bgClass} ${info.textClass} ${info.borderClass}`}
    >
      <Icone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{info.rotulo}</span>
    </span>
  );
}

export function BadgeFaixa({ faixa }: { faixa: string }) {
  const info = obterFaixaInfo(faixa);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-0.5 text-xs font-semibold text-light-on-surface">
      <span
        className={`inline-flex h-2.5 w-6 shrink-0 overflow-hidden rounded-[3px] border ${
          info.bordaClara ? 'border-light-outline' : 'border-black/15'
        }`}
        aria-hidden="true"
      >
        <span className="h-full flex-1" style={{ backgroundColor: info.corHex }} />
        <span className="h-full w-1.5 bg-brand-black" />
      </span>
      <span>{info.rotulo}</span>
    </span>
  );
}
