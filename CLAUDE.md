# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado do projeto

O Vanguard Camp é o gerenciador de campeonatos de jiu-jitsu da Vanguard. **A v1 cobre só a inscrição de atletas.** Em 2026-12-09 a T0 (estrutura do monorepo) está pronta: repositório git, workspace pnpm e um teste de fumaça por pacote; ainda não há código de domínio. Antes de trabalhar, leia:

- Spec (fonte da verdade sobre o comportamento): [docs/superpowers/specs/2026-12-09-inscricao-atletas-design.md](docs/superpowers/specs/2026-12-09-inscricao-atletas-design.md)
- Plano (arquitetura + tarefas T0–T33): [docs/superpowers/plans/2026-12-09-inscricao-atletas-plan.md](docs/superpowers/plans/2026-12-09-inscricao-atletas-plan.md)
- Checklist (acompanhamento: marque os itens conforme as tarefas forem concluídas): [docs/superpowers/plans/2026-12-09-inscricao-atletas-checklist.md](docs/superpowers/plans/2026-12-09-inscricao-atletas-checklist.md)

## Idioma

Documentos, nomes do domínio (`Inscricao`, `Campeonato`, `Responsavel`, `Faixa`…), nomes de erros e textos da interface ficam em **português do Brasil**. Identificadores do domínio em português, sem acento. A interface é pt-BR e mobile-first em `/inscricao` e `/consulta`.

## Stack e comandos

- Monorepo com pnpm workspaces, TypeScript project references, **só Vitest** (sem E2E de navegador, por decisão do usuário).
- Next.js App Router na Vercel; Supabase (Postgres, Storage para as fotos, Auth só para os admins).
- Se `pnpm` não estiver no PATH, use `corepack pnpm ...` (versão fixada em `packageManager`). Outros comandos na raiz: `pnpm typecheck` (`tsc --build`), `pnpm lint`, `pnpm format:check`, `pnpm test:cobertura`.
- Vitest 5 com `projects` em [vitest.config.ts](vitest.config.ts); cada pacote tem seu próprio `vitest.config.ts` e o nome `@vanguard-camp/<pacote>`. TypeScript fixado na 5.x (compatibilidade com typescript-eslint).
- `pnpm test` roda todos os pacotes e precisa estar verde ao fim de cada tarefa. Meta de cobertura para `domain` + `application`: ≥ 90%.
- Um único teste (`<pacote>` = `@vanguard-camp/domain` etc.): `pnpm --filter <pacote> exec vitest run <caminho-ou-padrão>` ou `pnpm vitest run -t "<nome do teste>"`.

## Arquitetura (Clean Architecture + DDD)

```
packages/domain        # entidades, objetos de valor, regras, erros de domínio tipados — zero dependências
packages/application   # casos de uso, portas (interfaces), DTOs — depende só de domain
packages/infra         # adaptadores: em memória (para testes) e Supabase (produção)
apps/web               # Next.js: páginas, server actions, composition root
supabase/migrations    # schema, RLS, bucket privado de fotos
```

A regra de dependência é garantida fisicamente pelo `package.json` de cada pacote: `domain` não depende de nada, e `application` nunca depende de `infra` nem de `web`.

- Agregados: `Campeonato` (`inscricoesAbertas(agora)`, `ehMenorNaDataDoEvento(nascimento)`) e `Inscricao` (`criar`, `aprovar`, `recusar(motivo)`, `voltarParaPendente`, `editar`, `trocarFoto`, `estaAtiva()`).
- Portas: `InscricaoRepository`, `CampeonatoRepository`, `FotoStorage`, `RateLimiter`, `Clock`, `IdGenerator`, `AuditLog`.
- Os repositórios têm **suítes de testes de contrato reutilizáveis**, executadas contra as versões em memória. Os adaptadores Supabase **não** têm teste automatizado (decisão do usuário); só os mapeadores puros entre domínio e linhas do banco têm testes unitários.
- O público nunca acessa as tabelas diretamente: o RLS bloqueia o papel anônimo e todos os fluxos públicos passam por server actions que usam a service role no servidor.

## Fluxo de trabalho

Cada fase do plano começa em uma branch nova a partir da `main` (`fase-<n>-<tema>`, ex.: `fase-1-dominio`).

Antes de criar qualquer branch nova, nesta ordem:

1. Atualize a `main` local (`git checkout main && git pull origin main`) para pegar o código mais recente.
2. Na `main` atualizada, confira no checklist se todas as tarefas das fases **anteriores** à fase que vai começar estão marcadas e mescladas. Se faltar alguma, avise o usuário antes de seguir.
3. Só então crie a branch a partir dessa `main`.

TDD estrito em cada tarefa: teste falhando → código mínimo → teste verde → refatoração → `pnpm test` verde; depois marque o item no checklist.

## Regras de domínio fáceis de errar

- Menor = menos de 18 anos **na data do evento**, não na data da inscrição. Menor exige `Responsavel`, e o aceite LGPD fica registrado como feito pelo responsável.
- Duplicidade: no mesmo campeonato, não pode haver outra inscrição `pendente` ou `aprovada` com o mesmo telefone + data de nascimento. Uma `recusada` não impede nova inscrição; reabrir uma recusada é bloqueado se já existir outra ativa. O banco também garante isso com um índice único parcial.
- A consulta pública (`/consulta`) por telefone + data de nascimento devolve **só** nome, URL assinada da foto, faixa, status e motivo da recusa, da inscrição mais recente. Nunca telefone, data de nascimento, peso, e-mail ou dados do responsável. A mensagem de "não encontrada" é genérica (não diz qual campo está errado). Limite: 10 consultas por minuto por IP.
- Fotos: bucket privado, servidas só por URL assinada de curta duração; jpg/png/webp até 5 MB, redimensionadas no servidor.
- Telefone guardado só com dígitos (celular com DDD).
- Apenas um campeonato ativo; as rotas públicas fixas `/inscricao` e `/consulta` sempre apontam para ele.
- Excluir uma inscrição remove o registro e a foto; a auditoria guarda só {ação, id, admin, data}, sem dados pessoais.
- Fora do escopo da v1 (não adicionar): categorias, chaves e resultados; **qualquer menção a pagamento ou taxa**; edição da inscrição pelo atleta; contas de atleta; envio de e-mail, WhatsApp ou SMS.
