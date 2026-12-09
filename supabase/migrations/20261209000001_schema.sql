-- T25 — Schema do Vanguard Camp: campeonatos, inscrições e auditoria.
-- Espelha os agregados do domínio; as regras também são garantidas aqui como última linha de defesa.

-- ---------------------------------------------------------------------------
-- campeonatos
-- ---------------------------------------------------------------------------
create table public.campeonatos (
  id                   uuid primary key,
  nome                 text        not null check (btrim(nome) <> ''),
  data_evento          date        not null,
  prazo_inscricao      timestamptz not null,
  contato_organizacao  text        not null check (btrim(contato_organizacao) <> ''),
  termo_versao         text        not null check (btrim(termo_versao) <> ''),
  termo_texto          text        not null check (btrim(termo_texto) <> ''),
  ativo                boolean     not null default false,
  criado_em            timestamptz not null default now()
);

-- No máximo um campeonato ativo.
create unique index campeonatos_um_ativo on public.campeonatos (ativo) where ativo;

-- Ativar um campeonato desativa o anterior, de forma atômica (mesmo contrato da porta
-- CampeonatoRepository: salvar um campeonato ativo desativa os demais).
create function public.campeonatos_desativar_outros() returns trigger
language plpgsql as $$
begin
  if new.ativo then
    update public.campeonatos set ativo = false where ativo and id <> new.id;
  end if;
  return new;
end;
$$;

create trigger campeonatos_desativar_outros
  before insert or update of ativo on public.campeonatos
  for each row execute function public.campeonatos_desativar_outros();

-- ---------------------------------------------------------------------------
-- inscricoes
-- ---------------------------------------------------------------------------
create table public.inscricoes (
  id              uuid primary key,
  campeonato_id   uuid not null references public.campeonatos (id),

  -- atleta
  nome            text    not null check (btrim(nome) <> ''),
  telefone        text    not null check (telefone ~ '^[1-9][0-9]9[0-9]{8}$'), -- só dígitos, celular com DDD
  nascimento      date    not null,
  sexo            text    not null check (sexo in ('masculino', 'feminino')),
  faixa           text    not null check (faixa in
                    ('branca', 'cinza', 'amarela', 'laranja', 'verde', 'azul', 'roxa', 'marrom', 'preta')),
  peso_kg         numeric(4, 1) not null check (peso_kg > 0),
  academia        text    not null check (btrim(academia) <> ''),
  email           text,
  foto_caminho    text    not null check (btrim(foto_caminho) <> ''),

  -- responsável (obrigatório só para menor: tudo preenchido ou tudo vazio)
  responsavel_nome                  text,
  responsavel_telefone              text check (responsavel_telefone ~ '^[1-9][0-9]9[0-9]{8}$'),
  responsavel_parentesco            text check (responsavel_parentesco in ('pai', 'mae', 'outro')),
  responsavel_parentesco_descricao  text,

  -- consentimento (LGPD)
  consentimento_aceito_em           timestamptz not null,
  consentimento_versao              text        not null check (btrim(consentimento_versao) <> ''),
  consentimento_pelo_responsavel    boolean     not null,

  -- controle
  status          text        not null default 'pendente'
                    check (status in ('pendente', 'aprovada', 'recusada')),
  motivo_recusa   text,
  criada_em       timestamptz not null,
  alterada_em     timestamptz not null,
  alterada_por    text,

  constraint inscricoes_responsavel_completo check (
    (responsavel_nome is null and responsavel_telefone is null and responsavel_parentesco is null)
    or (responsavel_nome is not null and btrim(responsavel_nome) <> ''
        and responsavel_telefone is not null and responsavel_parentesco is not null)
  ),
  constraint inscricoes_parentesco_outro check (
    (responsavel_parentesco = 'outro') = (responsavel_parentesco_descricao is not null)
  ),
  constraint inscricoes_aceite_do_responsavel check (
    not consentimento_pelo_responsavel or responsavel_nome is not null
  ),
  -- Motivo obrigatório se (e só se) recusada.
  constraint inscricoes_motivo_recusa check (
    (status = 'recusada') = (motivo_recusa is not null and btrim(motivo_recusa) <> '')
  )
);

-- Duplicidade: no mesmo campeonato, só uma inscrição pendente ou aprovada por telefone + nascimento.
-- Uma recusada não entra no índice, então não impede nova inscrição.
create unique index inscricoes_unica_ativa
  on public.inscricoes (campeonato_id, telefone, nascimento)
  where status in ('pendente', 'aprovada');

-- Consulta pública (mais recente por telefone + nascimento) e listagem do admin.
create index inscricoes_consulta
  on public.inscricoes (campeonato_id, telefone, nascimento, criada_em desc);
create index inscricoes_listagem
  on public.inscricoes (campeonato_id, criada_em desc);

-- ---------------------------------------------------------------------------
-- audit_log — sem dados pessoais: só {ação, id da inscrição, admin, data}.
-- Sem FK em inscricao_id: o registro de "excluir" deve sobreviver à inscrição removida.
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id            bigint generated always as identity primary key,
  acao          text        not null check (acao in ('aprovar', 'recusar', 'reabrir', 'editar', 'excluir')),
  inscricao_id  uuid        not null,
  admin         text        not null,
  em            timestamptz not null
);

create index audit_log_inscricao on public.audit_log (inscricao_id);
