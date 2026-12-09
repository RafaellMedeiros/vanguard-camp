-- T26 — Segurança: RLS e bucket privado de fotos.
--
-- Modelo de acesso:
--   * Público (papel `anon`): nenhum acesso direto às tabelas nem ao storage. Todos os fluxos
--     públicos (/inscricao, /consulta) passam por server actions que usam a service role no
--     servidor; a service role ignora o RLS.
--   * Admins (papel `authenticated`, via Supabase Auth): acesso total às tabelas do app.
--     IMPORTANTE: o cadastro público de usuários do Supabase Auth deve ficar DESABILITADO
--     (Authentication > Sign In / Providers > "Allow new users to sign up" desligado);
--     os admins são criados manualmente no painel. Qualquer usuário autenticado é admin.
--   * Fotos: bucket privado, sem política de storage para anon nem authenticated — o acesso é
--     só por URL assinada de curta duração, gerada no servidor.

-- ---------------------------------------------------------------------------
-- RLS nas tabelas
-- ---------------------------------------------------------------------------
alter table public.campeonatos enable row level security;
alter table public.inscricoes  enable row level security;
alter table public.audit_log   enable row level security;

-- Defesa em profundidade: o anon não tem nem o privilégio de tabela.
revoke all on public.campeonatos, public.inscricoes, public.audit_log from anon;
revoke all on sequence public.audit_log_id_seq from anon;

create policy campeonatos_admin on public.campeonatos
  for all to authenticated using (true) with check (true);

create policy inscricoes_admin on public.inscricoes
  for all to authenticated using (true) with check (true);

-- Auditoria: admins só leem e acrescentam; nunca alteram nem apagam registros.
revoke update, delete on public.audit_log from authenticated;

create policy audit_log_admin_select on public.audit_log
  for select to authenticated using (true);

create policy audit_log_admin_insert on public.audit_log
  for insert to authenticated with check (true);

-- ---------------------------------------------------------------------------
-- Bucket privado de fotos
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- storage.objects já tem RLS ativo no Supabase e nenhuma política é criada para este bucket:
-- anon e authenticated não leem nem gravam objetos; só a service role (servidor).
