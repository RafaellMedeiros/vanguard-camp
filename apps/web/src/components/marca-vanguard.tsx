import Link from 'next/link';

interface MarcaVanguardProps {
  sufixo?: string;
  href?: string;
  tamanho?: 'sm' | 'md';
}

export function MarcaVanguard({ sufixo, href, tamanho = 'md' }: MarcaVanguardProps) {
  const imgSize = tamanho === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const conteudo = (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/vanguard-logo.png"
        alt="Logo Vanguard"
        className={`${imgSize} shrink-0 rounded-full bg-brand-black object-cover`}
      />
      <span className="font-display text-base font-bold tracking-tight text-light-on-surface">
        VANGUARD CAMP
        {sufixo ? (
          <span className="ml-1.5 font-medium text-light-on-surface-variant">• {sufixo}</span>
        ) : null}
      </span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center hover:opacity-90">
        {conteudo}
      </Link>
    );
  }
  return conteudo;
}
