-- T27 — Rate limit em Postgres (decisão: tabela Postgres em vez de Upstash; sem serviço externo).
-- Janela fixa por chave (ex.: IP). `rate_limit_tentar` é atômica: o upsert serializa tentativas
-- concorrentes da mesma chave/janela.

create table public.rate_limits (
  chave      text        not null,
  janela     timestamptz not null,
  tentativas integer     not null default 0,
  primary key (chave, janela)
);

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Registra uma tentativa e devolve `true` se ainda está dentro do limite da janela.
create function public.rate_limit_tentar(p_chave text, p_limite integer, p_janela_segundos integer)
returns boolean
language plpgsql
as $$
declare
  v_janela timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_janela_segundos) * p_janela_segundos);
  v_tentativas integer;
begin
  -- Limpeza oportunista das janelas antigas desta chave.
  delete from public.rate_limits where chave = p_chave and janela < v_janela;

  insert into public.rate_limits as r (chave, janela, tentativas)
  values (p_chave, v_janela, 1)
  on conflict (chave, janela) do update set tentativas = r.tentativas + 1
  returning r.tentativas into v_tentativas;

  return v_tentativas <= p_limite;
end;
$$;

-- Só o servidor (service role) chama a função.
revoke execute on function public.rate_limit_tentar(text, integer, integer) from public, anon, authenticated;
