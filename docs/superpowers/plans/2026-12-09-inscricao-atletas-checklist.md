# Checklist — Vanguard Camp v1 (Inscrição de Atletas)

Plano completo: [2026-12-09-inscricao-atletas-plan.md](2026-12-09-inscricao-atletas-plan.md) · Spec: [../specs/2026-12-09-inscricao-atletas-design.md](../specs/2026-12-09-inscricao-atletas-design.md)

Regra para marcar um item: **teste escrito e falhando → código mínimo → teste verde → refatoração → `pnpm test` verde**.

---

## Fase 0 — Fundação

- [x] **T0 — Estrutura do monorepo**
  Criar o repositório git, o workspace pnpm com `packages/domain`, `packages/application`, `packages/infra` e `apps/web`, um tsconfig base, o Vitest workspace, ESLint e Prettier. Um teste de fumaça por pacote confirma que `pnpm test` roda tudo.

## Fase 1 — Domínio (`packages/domain`)

- [x] **T1 — `Telefone`**
  Testar e implementar o objeto que aceita telefone com ou sem máscara, guarda só os dígitos e rejeita número sem DDD ou com tamanho inválido de celular.
- [x] **T2 — `DataNascimento` e cálculo de idade**
  Testar e implementar a data de nascimento e o cálculo de idade numa data de referência, incluindo o aniversário no próprio dia e quem nasceu em 29/02.
- [x] **T3 — `Sexo`, `Faixa`, `StatusInscricao`**
  Testar e implementar as listas fechadas (faixas infantis e adultas, os status pendente/aprovada/recusada), rejeitando qualquer valor fora da lista.
- [x] **T4 — `Peso`**
  Testar e implementar o peso em kg: maior que zero e com no máximo uma casa decimal.
- [x] **T5 — `NomeCompleto`, `Email`, `Academia`**
  Testar e implementar a validação de nome não vazio, e-mail opcional mas válido quando informado, e academia "Vanguard" ou outro nome em texto não vazio.
- [x] **T6 — `Responsavel` e `Consentimento`**
  Testar e implementar o responsável (nome, telefone, parentesco; "outro" exige descrição) e o aceite do termo (data/hora, versão, se foi aceito pelo responsável).
- [x] **T7 — Agregado `Campeonato`**
  Testar e implementar o campeonato com nome, data, prazo, contato e termo; as inscrições ficam abertas até o prazo e fecham depois dele. Um atleta é menor se tiver menos de 18 anos na **data do evento**.
- [x] **T8 — Criação de `Inscricao`**
  Testar e implementar a criação: menor sem responsável dá erro; o aceite do menor fica registrado como feito pelo responsável; toda inscrição nasce **pendente**.
- [x] **T9 — Mudanças de status**
  Testar e implementar aprovar, recusar (motivo obrigatório) e voltar para pendente (limpa o motivo), registrando quem alterou e quando.
- [x] **T10 — Editar inscrição e trocar foto**
  Testar e implementar a edição de qualquer campo, revalidando as regras; por exemplo, mudar a data de nascimento para a de um menor passa a exigir responsável.

## Fase 2 — Portas e implementações em memória

- [x] **T11 — `InscricaoRepository` + testes de contrato**
  Definir a interface do repositório de inscrições e uma suíte de testes reutilizável (salvar, buscar por id, buscar a inscrição ativa ou a mais recente por telefone + nascimento, listar com filtro, remover) que roda contra a versão em memória.
- [x] **T12 — `CampeonatoRepository` + testes de contrato**
  Definir a interface do repositório de campeonatos e sua suíte de testes, cobrindo a regra de um único campeonato ativo e a busca do campeonato ativo.
- [x] **T13 — Fakes de apoio**
  Criar relógio fixo, gerador de ids sequencial, armazenamento de fotos em memória (com URL assinada falsa), limitador de tentativas por IP e log de auditoria em memória, para os casos de uso.

## Fase 3 — Casos de uso públicos (`packages/application`)

- [x] **T14 — Fazer inscrição**
  Testar e implementar o caso de uso: dá erro sem campeonato ativo, com prazo vencido ou com foto inválida (tipo ou acima de 5 MB). No sucesso, salva a inscrição como pendente com a versão do termo aceito.
- [x] **T15 — Duplicidade na inscrição**
  Testar e implementar o bloqueio quando já existe inscrição pendente ou aprovada com o mesmo telefone + nascimento. A nova inscrição é permitida se a anterior foi recusada ou se a existente é de outro campeonato.
- [x] **T16 — Consultar inscrição**
  Testar e implementar a consulta, que devolve só nome, foto (URL temporária), faixa, status e motivo. O teste garante que telefone, nascimento, peso, e-mail e responsável **não** aparecem. A consulta mostra a inscrição mais recente; quando nada é encontrado, a mensagem é genérica e traz o contato da organização.
- [x] **T17 — Limite de tentativas na consulta**
  Testar e implementar o limite de 10 consultas por minuto por IP: a 11ª é negada e outro IP não é afetado.

## Fase 4 — Casos de uso do admin

- [ ] **T18 — Listar e detalhar inscrições**
  Testar e implementar a lista com filtro por status e busca por nome (sem diferença entre maiúsculas e acentos), além do detalhe com todos os dados.
- [ ] **T19 — Aprovar e recusar**
  Testar e implementar a aprovação e a recusa com motivo obrigatório, registrando o admin que fez a ação.
- [ ] **T20 — Reabrir e alterar status**
  Testar e implementar a troca de status em qualquer direção, impedindo a reabertura de uma recusada quando já existe outra inscrição ativa com os mesmos dados.
- [ ] **T21 — Editar inscrição (admin)**
  Testar e implementar a edição de qualquer campo, mesmo depois do prazo; ao trocar a foto, a antiga é removida do armazenamento.
- [ ] **T22 — Excluir inscrição**
  Testar e implementar a exclusão definitiva do registro e da foto. O teste garante que a auditoria guarda só a ação, o id, o admin e a data, sem dados pessoais.
- [ ] **T23 — Exportar CSV**
  Testar e implementar a exportação com cabeçalho, tratamento de vírgula, aspas e quebra de linha, em UTF-8 com BOM para abrir certo no Excel.
- [ ] **T24 — Gerenciar campeonatos**
  Testar e implementar criar, editar e ativar campeonato (ativar desativa o anterior) e o termo de consentimento provisório padrão.

## Fase 5 — Infra Supabase (sem testes automatizados, exceto mapeadores)

- [ ] **T25 — Migrations do banco**
  Criar as tabelas `campeonatos`, `inscricoes` e `audit_log`, um índice que impede duas inscrições ativas iguais no banco e uma restrição de um único campeonato ativo.
- [ ] **T26 — Segurança do banco e fotos**
  Configurar o RLS para que o público não acesse as tabelas diretamente (tudo passa pelo servidor), restringir o acesso dos admins ao login do Supabase Auth e deixar o bucket de fotos privado.
- [ ] **T27 — Adaptadores Supabase**
  Implementar os repositórios, o armazenamento de fotos (redimensionamento com `sharp`, URL assinada curta), a auditoria e o limitador de tentativas reais. Os mapeadores entre domínio e linhas do banco ganham testes unitários.

## Fase 6 — Web (`apps/web`)

- [ ] **T28 — Ligação das camadas e formulários**
  Montar a composição que entrega os adaptadores reais aos casos de uso, com testes de conversão de formulário em comando e de erro de domínio em mensagem em português.
- [ ] **T29 — Página `/inscricao`**
  Construir o formulário mobile-first: a seção do responsável aparece para menor, há telas de "inscrições encerradas" e "sem campeonato ativo", e a confirmação diz "pendente".
- [ ] **T30 — Página `/consulta`**
  Construir a consulta por telefone + data de nascimento, mostrando o resumo ou a mensagem genérica com o contato da organização.
- [ ] **T31 — Área do admin: inscrições**
  Construir o login e a proteção das rotas `/admin`, a lista, o detalhe, aprovar/recusar/reabrir, a edição, a exclusão com confirmação e o botão de exportar CSV.
- [ ] **T32 — Área do admin: campeonatos**
  Construir as telas para criar e editar campeonato, ativar e configurar o texto e a versão do termo.
- [ ] **T33 — Deploy**
  Criar o projeto Supabase de produção, aplicar as migrations, publicar na Vercel e criar as contas de admin manualmente.

---

## Verificação final

- [ ] `pnpm test` verde em todos os pacotes; cobertura de `domain` + `application` ≥ 90%.
- [ ] Regras exigidas pelo spec cobertas por testes: menoridade (T2, T7, T8), duplicidade (T15, T20), prazo (T7, T14), exposição da consulta (T16).
- [ ] Teste manual no ambiente real:
  - [ ] Inscrever um atleta maior e um menor (com responsável).
  - [ ] Tentar inscrição duplicada e ver a orientação.
  - [ ] Consultar com dados certos e errados (mensagem genérica).
  - [ ] Recusar com motivo, consultar e se inscrever de novo.
  - [ ] Reabrir a recusada com outra inscrição ativa e ver o bloqueio.
  - [ ] Excluir uma inscrição e conferir que a foto sumiu e a auditoria não tem dados pessoais.
  - [ ] Exportar o CSV e abrir no Excel.
  - [ ] Passar do prazo e ver o formulário fechado (consulta e admin continuam funcionando).
  - [ ] Abrir a URL de uma foto depois que ela expirou e ver que não funciona mais.
