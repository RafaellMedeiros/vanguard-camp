# Plano — Vanguard Camp v1 (Inscrição de Atletas) em TDD + Clean Architecture + DDD

## Context
O repositório só tem o spec [docs/superpowers/specs/2026-12-09-inscricao-atletas-design.md](docs/superpowers/specs/2026-12-09-inscricao-atletas-design.md) (inscrição pública, consulta por telefone+nascimento, admin aprova/recusa/edita/exclui/exporta, campeonatos com um ativo, LGPD). Não há código. Objetivo: quebrar a v1 em tarefas pequenas, cada uma começando pelo teste (red → green → refactor), com camadas Clean Architecture e modelo DDD.

Decisões do usuário: **só Vitest** (sem E2E de navegador), **infra testada só com repositórios em memória** (adaptadores Supabase sem teste automatizado), **monorepo com pacotes**, plano registrado no repo (copiar este arquivo para `docs/superpowers/plans/2026-12-09-inscricao-atletas-plan.md` na Tarefa 0).

## Arquitetura
Monorepo **pnpm workspaces** + TypeScript project references + Vitest workspace.

```
packages/domain        # entidades, VOs, regras, erros de domínio — zero dependências
packages/application   # casos de uso, portas (interfaces), DTOs — depende só de domain
packages/infra         # adaptadores: in-memory (testes) e Supabase (prod) — depende de application/domain
apps/web               # Next.js App Router: páginas, server actions, composition root
supabase/migrations    # schema, RLS, bucket privado de fotos
```
A regra de dependência é garantida fisicamente pelos `package.json` (domain não importa nada).

**Modelo de domínio (DDD)**
- Agregado `Campeonato`: nome, dataEvento, prazoInscricao, contatoOrganizacao, termo {versão, texto}, ativo. Métodos: `inscricoesAbertas(agora)`, `ehMenorNaDataDoEvento(nascimento)`.
- Agregado `Inscricao`: dados do atleta, `Responsavel?`, `Consentimento`, `FotoRef`, status, motivoRecusa, auditoria (criadaEm, alteradaEm, alteradaPor). Métodos: `criar`, `aprovar`, `recusar(motivo)`, `voltarParaPendente`, `editar`, `trocarFoto`; `estaAtiva()` (pendente|aprovada).
- VOs: `Telefone` (normaliza p/ dígitos, celular com DDD), `DataNascimento`, `Sexo`, `Faixa` (lista fechada incl. infantis), `Peso` (kg, 1 casa, >0), `Academia` (Vanguard | outra), `Email?`, `NomeCompleto`, `Responsavel` (nome, telefone, parentesco pai|mãe|outro(texto)), `Consentimento` (aceitoEm, versão, aceitoPeloResponsavel), `StatusInscricao`, `MotivoRecusa`.
- Erros de domínio tipados (`InscricoesEncerradas`, `ResponsavelObrigatorio`, `InscricaoDuplicada`, `MotivoRecusaObrigatorio`, …).

**Portas (application)**: `InscricaoRepository`, `CampeonatoRepository`, `FotoStorage` (salvar redimensionada, urlAssinada, remover), `RateLimiter`, `Clock`, `IdGenerator`, `AuditLog`, `CsvExporter` (ou função pura).

## Tarefas (cada uma: escrever teste falhando → implementar mínimo → refatorar)

### Fase 0 — Fundação
0. `git init`; pnpm workspace, tsconfig base, Vitest workspace, ESLint/Prettier; copiar plano para `docs/superpowers/plans/`. Teste de fumaça: um `expect(true)` por pacote roda em `pnpm test`.

### Fase 1 — Domínio (packages/domain), testes unitários puros
1. VO `Telefone`: aceita formatos com máscara, normaliza p/ dígitos, rejeita sem DDD / tamanho inválido.
2. VO `DataNascimento` + cálculo de idade numa data de referência (aniversário no dia, 29/02).
3. VOs enumerados: `Sexo`, `Faixa`, `StatusInscricao` — rejeitam valores fora da lista.
4. VO `Peso`: >0, arredonda/valida 1 casa decimal.
5. VOs `NomeCompleto`, `Email` (opcional), `Academia` (Vanguard ou texto não vazio).
6. VO `Responsavel` (parentesco "outro" exige texto) e `Consentimento`.
7. Agregado `Campeonato`: criação válida; `inscricoesAbertas(agora)` antes/no/depois do prazo; `ehMenorNaDataDoEvento` (17a364d vs 18a no dia do evento).
8. `Inscricao.criar`: menor sem responsável → erro; maior ignora/aceita sem responsável; consentimento de menor marcado como dado pelo responsável; status inicial pendente.
9. Transições de status: aprovar, recusar sem motivo → erro, recusar com motivo, voltar a pendente limpa motivo; registra alteradaPor/alteradaEm.
10. `Inscricao.editar` / `trocarFoto`: revalida invariantes (ex.: nova data de nascimento tornando menor exige responsável).

### Fase 2 — Portas e fakes (packages/application + packages/infra/in-memory)
11. Definir portas; **suite de contrato** reutilizável para `InscricaoRepository` (salvar, porId, `buscarAtivaPor(campeonato, telefone, nascimento, excetoId?)`, `maisRecentePor(...)`, listar com filtro status + busca por nome, remover) rodando contra `InMemoryInscricaoRepository`.
12. Suite de contrato + fake para `CampeonatoRepository` (ativo único, `obterAtivo`).
13. Fakes: `FixedClock`, `SequentialIdGenerator`, `InMemoryFotoStorage` (registra uploads/remoções, URL assinada fake), `InMemoryRateLimiter` (janela por IP), `InMemoryAuditLog`.

### Fase 3 — Casos de uso públicos (packages/application)
14. `RealizarInscricao`: sem campeonato ativo → erro; prazo vencido → `InscricoesEncerradas`; foto inválida (tipo/>5 MB) → erro; sucesso salva com pendente + versão do termo + aceite.
15. `RealizarInscricao` — duplicidade: bloqueia se existe pendente/aprovada com mesmo telefone+nascimento; permite se a anterior está recusada; não colide entre campeonatos.
16. `ConsultarInscricao`: retorna **só** nome, URL assinada da foto, faixa, status, motivo (teste afirma ausência de telefone, nascimento, peso, e-mail, responsável); escolhe a mais recente; não encontrada → resposta genérica única + contato da organização.
17. `ConsultarInscricao` — rate limit: 11ª tentativa no mesmo minuto/IP é negada; outro IP não é afetado.

### Fase 4 — Casos de uso do admin
18. `ListarInscricoes` (filtro status, busca por nome case/acento-insensível) e `ObterDetalheInscricao`.
19. `AprovarInscricao`, `RecusarInscricao` (motivo obrigatório) com autor registrado.
20. `AlterarStatus`/reabrir recusada: impede se já houver outra ativa com mesmo telefone+nascimento.
21. `EditarInscricao` (qualquer campo, inclusive foto: remove a antiga do storage); editar permitido após o prazo.
22. `ExcluirInscricao`: remove registro e foto; audit log contém só {ação, id, admin, data} — teste afirma ausência de dados pessoais.
23. `ExportarInscricoesCsv`: cabeçalho, escapes (vírgula/aspas/quebra de linha), UTF-8 com BOM para Excel.
24. Campeonatos: `CriarCampeonato`, `EditarCampeonato`, `AtivarCampeonato` (desativa o anterior), termo provisório padrão.

### Fase 5 — Infra Supabase (packages/infra/supabase; sem testes automatizados, por decisão)
25. Migrations: tabelas `campeonatos`, `inscricoes`, `audit_log`; índice único parcial (campeonato, telefone, nascimento) WHERE status in (pendente, aprovada); constraint de um único ativo.
26. RLS: anon sem SELECT/INSERT direto nas tabelas — todo acesso público passa por server actions com service role no servidor; admins autenticados via Supabase Auth. Bucket de fotos privado.
27. Adaptadores: `SupabaseInscricaoRepository`, `SupabaseCampeonatoRepository`, `SupabaseFotoStorage` (resize com `sharp`, URL assinada curta), `SupabaseAuditLog`, rate limiter (tabela Postgres ou Upstash — decidir na tarefa). Mapeadores domínio↔linha **com teste unitário** (são puros).

### Fase 6 — Web (apps/web)
28. Composition root (injeta Supabase em prod; fakes em dev opcional). Testes Vitest dos **parsers de formulário** (FormData → comando) e mapeamento erro de domínio → mensagem PT-BR.
29. `/inscricao` mobile-first: seção Responsável aparece quando menor; estados "encerradas" e "sem campeonato ativo"; confirmação pendente.
30. `/consulta`.
31. `/admin/login` + middleware de proteção; lista, detalhe, ações, edição, exclusão com confirmação, exportação CSV.
32. `/admin/campeonatos` (CRUD + ativar + termo).
33. Deploy Vercel + projeto Supabase; checklist manual dos fluxos.

## Verificação
- `pnpm test` (Vitest em todos os pacotes) verde ao fim de cada tarefa; cobertura de domain+application ≥ 90%.
- Cobertura obrigatória do spec §8: menoridade (T2, T7, T8), duplicidade (T15, T20), prazo (T7, T14), exposição da consulta (T16).
- Fases 5–6: checklist manual em ambiente Supabase real (inscrever maior/menor, duplicar, consultar, recusar e reinscrever, reabrir com conflito, excluir, exportar CSV, prazo vencido) — já que não haverá teste automatizado de infra/E2E.
