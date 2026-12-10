import type { FaixaValor, StatusInscricaoValor } from '@vanguard-camp/domain';

export interface FaixaInfo {
  valor: FaixaValor;
  rotulo: string;
  infantil: boolean;
  corHex: string;
  bordaClara?: boolean;
}

export const FAIXAS_INFO: readonly FaixaInfo[] = [
  { valor: 'branca', rotulo: 'Branca', infantil: false, corHex: '#F8FAFC', bordaClara: true },
  { valor: 'cinza', rotulo: 'Cinza', infantil: true, corHex: '#94A3B8' },
  { valor: 'amarela', rotulo: 'Amarela', infantil: true, corHex: '#EAB308' },
  { valor: 'laranja', rotulo: 'Laranja', infantil: true, corHex: '#EA580C' },
  { valor: 'verde', rotulo: 'Verde', infantil: true, corHex: '#16A34A' },
  { valor: 'azul', rotulo: 'Azul', infantil: false, corHex: '#2563EB' },
  { valor: 'roxa', rotulo: 'Roxa', infantil: false, corHex: '#7C3AED' },
  { valor: 'marrom', rotulo: 'Marrom', infantil: false, corHex: '#78350F' },
  { valor: 'preta', rotulo: 'Preta', infantil: false, corHex: '#18181B' },
] as const;

export function obterFaixaInfo(valor: string): FaixaInfo {
  return (
    FAIXAS_INFO.find((f) => f.valor === valor) ?? {
      valor: 'branca',
      rotulo: valor,
      infantil: false,
      corHex: '#F8FAFC',
      bordaClara: true,
    }
  );
}

export const STATUS_INFO: Record<
  StatusInscricaoValor,
  { rotulo: string; bgClass: string; textClass: string; borderClass: string }
> = {
  pendente: {
    rotulo: 'Pendente',
    bgClass: 'bg-status-pending-bg',
    textClass: 'text-status-pending-fg',
    borderClass: 'border-status-pending/30',
  },
  aprovada: {
    rotulo: 'Aprovada',
    bgClass: 'bg-status-approved-bg',
    textClass: 'text-status-approved-fg',
    borderClass: 'border-status-approved/30',
  },
  recusada: {
    rotulo: 'Recusada',
    bgClass: 'bg-status-rejected-bg',
    textClass: 'text-status-rejected-fg',
    borderClass: 'border-status-rejected/30',
  },
};

export function formatarDataBr(iso: string): string {
  const partes = iso.split('-');
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function formatarDataHoraBr(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
    .format(data)
    .replace(', ', ' às ');
}

export function formatarTelefoneBr(digitos: string): string {
  const soDigitos = digitos.replace(/\D/g, '');
  if (soDigitos.length === 11) {
    return `(${soDigitos.slice(0, 2)}) ${soDigitos.slice(2, 7)}-${soDigitos.slice(7)}`;
  }
  if (soDigitos.length === 10) {
    return `(${soDigitos.slice(0, 2)}) ${soDigitos.slice(2, 6)}-${soDigitos.slice(6)}`;
  }
  return digitos;
}

export function formatarPesoBr(kg: number): string {
  return kg.toFixed(1).replace('.', ',');
}

export function paraDatetimeLocal(data: Date): string {
  const ajustada = new Date(data.getTime() - data.getTimezoneOffset() * 60_000);
  return ajustada.toISOString().slice(0, 16);
}
