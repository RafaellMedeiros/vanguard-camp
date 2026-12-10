# Especificação de Telas para o Google Stitch — Vanguard Camp (v1)

Este documento descreve todas as telas da **v1 do Vanguard Camp** (gerenciador de campeonatos de Jiu-Jitsu da Vanguard), estruturadas como **prompts prontos para copiar e colar no Google Stitch**, respeitando as regras de domínio, privacidade (LGPD) e limites de escopo definidos em [docs/superpowers/specs/2026-12-09-inscricao-atletas-design.md](superpowers/specs/2026-12-09-inscricao-atletas-design.md).

## Como usar no Google Stitch

1. O projeto tem duas superfícies com modos diferentes no Stitch:
   - **Fluxo Público do Atleta (Telas 1 a 4):** selecione o modo **Mobile** no Stitch (foco 100% mobile-first).
   - **Área Administrativa (Telas 5 a 8):** selecione o modo **Web / Desktop** no Stitch.
2. Gere **uma tela por vez** colando o **Bloco Base de Contexto** junto com o prompt da tela desejada (ou gere a primeira tela e peça as seguintes na mesma sessão). A paleta de cores e o tema ficam livres para ajuste direto nas ferramentas de tema do Stitch.
3. Os prompts incluem **restrições negativas explícitas** para impedir que a IA invente campos de pagamento, categorias de peso, chaves ou login de atleta.

---

## Mapa de Navegação das Telas

```mermaid
flowchart LR
  subgraph Publico["Área Pública — Mobile-First"]
    T1["Tela 1: Ficha de Inscrição (/inscricao)"] --> T2["Tela 2: Confirmação Pendente"]
    T1 -. "Prazo encerrado / Sem ativo" .-> T3["Tela 3: Estados de Bloqueio"]
    T2 --> T4["Tela 4: Consulta de Status (/consulta)"]
    T1 <--> T4
  end

  subgraph Admin["Área Restrita — Web Desktop"]
    T5["Tela 5: Login Admin (/admin/login)"] --> T6["Tela 6: Lista de Inscrições (/admin)"]
    T6 --> T7["Tela 7: Detalhe e Edição (/admin/inscricoes/:id)"]
    T6 <--> T8["Tela 8: Campeonatos (/admin/campeonatos)"]
  end
```

---

## Bloco Base de Contexto e Diretrizes de UI

Cole este parágrafo no início da sua sessão no Google Stitch para manter consistência funcional e estrutural entre as telas:

```text
Contexto do produto "Vanguard Camp" (sistema de inscrição para campeonatos de Jiu-Jitsu da academia Vanguard):
- Idioma: 100% Português do Brasil (pt-BR).
- Estilo estrutural: Esportivo moderno, limpo, confiável e direto ao ponto, com boa hierarquia visual e leitura rápida no celular.
- Usabilidade: Labels sempre visíveis acima dos inputs, áreas de toque mínimas de 48px no mobile e diferenciação semântica clara para os 3 status de inscrição (Pendente, Aprovada, Recusada).
- REGRA ESTRITA DE ESCOPO: NUNCA inclua preços, taxas, Pix, pagamento, escolha de categoria, Gi/No-Gi, absoluto, chaves de luta, criação de senha/conta para atleta ou promessa de envio de e-mail/WhatsApp.
```

---

## Parte 1 — Área Pública do Atleta (Selecionar modo `Mobile` no Stitch)

### Tela 1: Ficha de Inscrição do Atleta (`/inscricao`)

> **Nota:** Como a seção **Responsável Legal** é condicional (só aparece quando a idade calculada **na data do evento** é menor que 18 anos), o prompt abaixo já pede a tela com essa seção visível para contemplar todos os componentes.

```text
Crie uma tela mobile (390px de largura, rolagem vertical) em Português do Brasil para a página pública de inscrição de atletas "/inscricao" do "Vanguard Camp".

1. CABEÇALHO COMPACTO:
- Marca "VANGUARD CAMP" no topo e link discreto à direita: "Consultar inscrição →".
- Card de destaque do campeonato ativo: título "1º Campeonato Vanguard de Jiu-Jitsu", chip "Data do evento: 15/03/2027" e chip "Inscrições até: 10/03/2027 às 23:59".

2. UPLOAD DE FOTO DO ATLETA:
- Área amigável para envio de foto de rosto com avatar circular de preview, botão "Tirar foto ou escolher imagem" e texto auxiliar: "Foto nítida do rosto para identificação • JPG, PNG ou WebP até 5 MB".

3. SEÇÃO "DADOS DO ATLETA":
- Campo "Nome completo" (obrigatório).
- Campo "Telefone celular (com DDD)" com máscara "(11) 99999-9999" e dica abaixo: "Será usado junto com sua data de nascimento para consultar o status".
- Campo "Data de nascimento" (formato DD/MM/AAAA).
- Seletor "Sexo" em 2 botões lado a lado (segmented control): "Masculino" | "Feminino".
- Seletor "Faixa" mostrando indicador colorido da faixa, com as opções da lista fechada: Branca, Cinza, Amarela, Laranja, Verde, Azul, Roxa, Marrom, Preta (agrupando ou sinalizando Cinza a Verde como infantis).
- Campo numérico "Peso atual (kg)" com sufixo "kg" e exemplo "76,5" (uma casa decimal).
- Campo "Academia / Equipe": 2 opções rápidas em chips ("Vanguard" selecionável com 1 toque | "Outra academia"); mostre "Outra academia" selecionado exibindo logo abaixo o input "Nome da academia ou equipe".
- Campo "E-mail (opcional)" claramente marcado como opcional.

4. SEÇÃO CONDICIONAL "RESPONSÁVEL LEGAL" (card destacado):
- Banner interno: "Atleta menor de 18 anos na data do evento — informe os dados do responsável legal."
- Campo "Nome completo do responsável".
- Campo "Telefone do responsável (com DDD)".
- Seletor "Parentesco" com 3 opções: "Pai", "Mãe", "Outro" (mostre um campo condicional "Qual parentesco?" para o caso de "Outro"). NÃO inclua campo de CPF.

5. SEÇÃO "TERMO DE USO DE DADOS (LGPD)":
- Caixa compacta com texto rolável do termo de consentimento da organização e etiqueta discreta "Versão 1.0".
- Checkbox obrigatório: "Na qualidade de responsável legal informado acima, li e aceito o termo de uso de dados pessoais para organização do campeonato."

6. RODAPÉ:
- Botão primário largo (100% da largura, 52px de altura): "Enviar inscrição".

RESTRIÇÕES: Não inclua valores, pagamento, taxa, escolha de categoria, login/senha ou aviso de confirmação por WhatsApp/e-mail.
```

---

### Tela 2: Confirmação de Inscrição Recebida (`/inscricao`)

```text
Crie uma tela mobile em Português do Brasil para o estado de confirmação pós-envio da inscrição no "Vanguard Camp".

LAYOUT CENTRALIZADO E CLARO:
1. Topo com marca "VANGUARD CAMP".
2. Card principal de sucesso:
   - Ícone de check/ampulheta e título grande: "Inscrição recebida!".
   - Badge de destaque: "Status: Pendente".
   - Texto explicativo curto: "Sua ficha foi enviada e aguarda aprovação manual da organização."
3. Card informativo "Como acompanhar sua inscrição":
   - Instrução passo a passo simples: "Guarde o telefone e a data de nascimento informados. Você pode consultar a qualquer momento se sua inscrição foi aprovada ou recusada."
   - NÃO mencione envio de e-mail, SMS ou WhatsApp.
4. Ações:
   - Botão primário largo: "Consultar status da inscrição".
   - Botão secundário outline: "Fazer nova inscrição" (útil para responsável inscrevendo outro atleta).
```

---

### Tela 3: Estados de Bloqueio da Inscrição (`/inscricao` fechada)

```text
Crie uma tela mobile em Português do Brasil mostrando os 2 estados de bloqueio da página "/inscricao" do "Vanguard Camp" (divididos em dois cards ou variações empilhadas para referência):

VARIAÇÃO A — INSCRIÇÕES ENCERRADAS:
- Cabeçalho "VANGUARD CAMP" e nome "1º Campeonato Vanguard de Jiu-Jitsu".
- Ícone de calendário fechado, título "Inscrições encerradas" e texto: "O prazo para novas inscrições neste campeonato terminou."
- Bloco de ajuda com "Dúvidas? Fale com a organização: (11) 98888-7777 — Secretaria Vanguard".
- Botão primário em destaque: "Já me inscrevi — Consultar meu status" (levando para /consulta).

VARIAÇÃO B — SEM CAMPEONATO ATIVO:
- Cabeçalho "VANGUARD CAMP".
- Estado vazio minimalista com ícone esportivo discreto e mensagem: "Nenhum campeonato com inscrições abertas no momento."
```

---

### Tela 4: Consulta Pública de Inscrição (`/consulta`)

> **Atenção (Privacidade LGPD):** Na consulta pública, o card de resultado **jamais** deve exibir telefone, data de nascimento, peso, e-mail ou dados do responsável — apenas **foto, nome, faixa, status** e (se recusada) **motivo da recusa**.

```text
Crie uma tela mobile em Português do Brasil para a página pública "/consulta" ("Consultar Inscrição") do "Vanguard Camp".

1. CABEÇALHO E FORMULÁRIO DE BUSCA:
- Topo com "VANGUARD CAMP" e link "← Ir para inscrição".
- Título "Consultar inscrição" e subtítulo "1º Campeonato Vanguard de Jiu-Jitsu".
- Campo "Telefone cadastrado (com DDD)".
- Campo "Data de nascimento (DD/MM/AAAA)".
- Botão primário largo: "Consultar".

2. RESULTADO DA CONSULTA (exiba o card de resultado abaixo do formulário, e variações compactas dos estados de status):
- Card principal do Atleta (EXIBA APENAS ESTES 4 DADOS — proibido mostrar telefone, nascimento, peso, e-mail ou responsável):
  - Foto do rosto do atleta (avatar grande 72px arredondado).
  - Nome completo: "Lucas Almeida Costa".
  - Badge visual da Faixa: "Faixa Azul" (com indicador na cor da faixa).
  - Badge de Status. Mostre os 3 visuais possíveis:
    a) "Pendente" — texto curto: "Aguardando análise da organização."
    b) "Aprovada" — texto curto: "Inscrição confirmada no campeonato."
    c) "Recusada" — caixa de alerta exibindo "Motivo da recusa: Foto escura e fora de foco. Envie uma nova inscrição com foto nítida do rosto." + link "Fazer nova inscrição".
- Rodapé fixo dentro da área de consulta:
  - Texto de suporte (já que o atleta não edita dados sozinho): "Precisa corrigir algum dado? Entre em contato com a organização: WhatsApp (11) 98888-7777".

3. NOTA VISUAL DE ERRO GENÉRICO (banner discreto de referência):
- Estado não encontrado: "Nenhuma inscrição encontrada com esses dados." (sem especificar qual campo errou) + contato da organização.
```

---

## Parte 2 — Área Administrativa (Selecionar modo `Web / Desktop` no Stitch)

### Tela 5: Login do Administrador (`/admin/login`)

```text
Crie uma tela web desktop minimalista em Português do Brasil para "/admin/login" do "Vanguard Camp".

- Card centralizado.
- Marca "VANGUARD CAMP" + subtítulo "Área da Organização".
- Campo "E-mail".
- Campo "Senha".
- Botão primário largo: "Entrar".
- Texto discreto no rodapé do card: "Acesso restrito à equipe organizadora."
- NÃO inclua link de "Criar conta / Cadastre-se" nem botões de login social (Google/Apple).
```

---

### Tela 6: Lista de Inscrições do Campeonato (`/admin`)

```text
Crie uma tela web desktop (1440px) em Português do Brasil para o painel administrativo de inscrições do "Vanguard Camp".

1. TOPBAR / NAVEGAÇÃO:
- Esquerda: Logo "VANGUARD CAMP • Admin", menu horizontal com 2 itens: "Inscrições" (ativo) e "Campeonatos".
- Direita: e-mail "admin@vanguard.com.br" e botão "Sair".

2. CABEÇALHO DA PÁGINA:
- Título "Inscrições" + seletor/indicador do campeonato atual: "1º Campeonato Vanguard de Jiu-Jitsu" com badge "Campeonato Ativo".
- 4 mini-cards de resumo na mesma linha: "Total: 84", "Pendentes: 19", "Aprovadas: 61", "Recusadas: 4".
- Botão secundário no canto direito com ícone de planilha/download: "Exportar CSV".

3. BARRA DE FILTROS:
- Campo de busca com lupa: "Buscar atleta por nome...".
- Filtro segmentado por status (pills/tabs): "Todas (84)", "Pendentes (19)", "Aprovadas (61)", "Recusadas (4)".

4. TABELA DE INSCRIÇÕES:
- Colunas limpas e bem espaçadas:
  1. "Foto" (avatar circular 40px)
  2. "Atleta" (Nome completo + badge sutil "Menor" quando tiver menos de 18 anos na data do evento)
  3. "Academia" (ex.: "Vanguard", "Alliance", "Checkmat")
  4. "Faixa" (badge com indicador da cor da faixa: Branca, Cinza, Azul, Roxa, etc.)
  5. "Status" (badge Pendente / Aprovada / Recusada)
  6. "Data da inscrição" (ex.: "09/12/2026 14:32")
  7. "Ações" (botões rápidos: "Aprovar", "Recusar" e link "Detalhes →")

RESTRIÇÕES: Não inclua colunas de pagamento, categoria de peso ou chaves.
```

---

### Tela 7: Detalhe, Edição e Moderação da Inscrição (`/admin/inscricoes/[id]`)

```text
Crie uma tela web desktop (1440px) em Português do Brasil para a página de detalhe e edição de uma inscrição no painel admin do "Vanguard Camp", incluindo os modais de Recusa e Exclusão.

1. CABEÇALHO DE AÇÕES:
- Link "← Voltar para lista de inscrições".
- Nome do atleta em destaque ("Gabriel Souza Martins"), badge "Menor na data do evento" e badge de status atual ("Pendente").
- Barra de decisão no topo direito:
  - Botão primário de aprovação: "Aprovar inscrição"
  - Botão destrutivo outline: "Recusar inscrição"
  - Botão neutro secundário: "Voltar para pendente" (usado quando já aprovada/recusada para corrigir engano).

2. LAYOUT EM 2 COLUNAS:

COLUNA ESQUERDA (1/3 da largura):
- Card da Foto: foto ampliada do rosto do atleta + botão "Trocar foto (JPG/PNG/WebP até 5 MB)".
- Card "Controle e Auditoria LGPD" (somente leitura):
  - Termo aceito: "Versão 1.0" em "09/12/2026 às 14:32"
  - Origem do aceite: "Aceito pelo responsável legal"
  - Criada em: "09/12/2026 às 14:32"
  - Última alteração: "09/12/2026 às 15:10 por admin@vanguard.com.br"
  - (Quando status = Recusada, exibir caixa destacada com o "Motivo da recusa").

COLUNA DIREITA (2/3 da largura) — FORMULÁRIO EDITÁVEL PELO ADMIN:
- Seção "Dados do Atleta": Nome completo, Telefone com DDD, Data de nascimento, Sexo (Masculino/Feminino), Faixa (Branca a Preta, incluindo infantis), Peso (kg com 1 casa decimal), Academia/Equipe (Vanguard ou outra), E-mail (opcional).
- Seção "Dados do Responsável Legal": Nome completo, Telefone com DDD, Parentesco (Pai / Mãe / Outro + campo descrição).
- Rodapé do formulário com botão primário "Salvar alterações".

3. ZONA DE EXCLUSÃO (rodapé inferior separado):
- Título "Excluir inscrição definitivamente", texto explicativo: "Remove permanentemente os dados pessoais e a foto deste atleta (para solicitações LGPD ou inscrições de teste/spam). Apenas o registro anônimo da exclusão permanece no log." e botão destrutivo "Excluir inscrição".

4. EXIBA TAMBÉM 2 PEQUENOS MODAIS DE REFERÊNCIA AO LADO OU SOBREPOSTOS:
- Modal "Recusar inscrição": campo de texto obrigatório "Motivo da recusa (visível ao atleta na consulta)" + botões "Cancelar" e "Confirmar recusa".
- Modal "Confirmar exclusão definitiva": aviso de ação irreversível + botões "Cancelar" e "Sim, excluir dados e foto".
```

---

### Tela 8: Gestão e Configuração de Campeonatos (`/admin/campeonatos`)

```text
Crie uma tela web desktop (1440px) em Português do Brasil para "/admin/campeonatos" do "Vanguard Camp", com a listagem de campeonatos à esquerda e o painel/formulário de edição à direita.

1. TOPBAR:
- Mesma navegação do admin com o item "Campeonatos" ativo.

2. COLUNA ESQUERDA — LISTA DE CAMPEONATOS:
- Cabeçalho com título "Campeonatos" e botão "+ Novo campeonato".
- Nota informativa: "Apenas um campeonato fica ativo por vez. Os links públicos /inscricao e /consulta sempre apontam para o campeonato ativo."
- Card 1 (destacado): "1º Campeonato Vanguard de Jiu-Jitsu" • Badge "ATIVO" • Badge "Inscrições abertas" • Data do evento: 15/03/2027 • Prazo: 10/03/2027 23:59 • Botão "Editar configurações".
- Card 2 (neutro): "Copa Interna de Inverno Vanguard" • Badge "Inativo" • Data do evento: 20/07/2027 • Botões "Editar" e "Tornar ativo".

3. COLUNA DIREITA — FORMULÁRIO "CONFIGURAÇÕES DO CAMPEONATO":
- Campo "Nome do campeonato".
- Campo "Data do evento (DD/MM/AAAA)" com texto auxiliar: "Usada para calcular se o atleta terá menos de 18 anos no dia do campeonato".
- Campo "Prazo limite de inscrição (Data e hora)" com texto auxiliar: "Após esse horário, o formulário público /inscricao fecha automaticamente".
- Campo "Contato da organização" (ex.: "WhatsApp Secretaria Vanguard: (11) 98888-7777") com texto auxiliar: "Exibido aos atletas na consulta e em avisos de erro".
- Bloco "Termo de Consentimento (LGPD)":
  - Campo curto "Versão do termo" (ex.: "1.0" ou "provisorio-1").
  - Textarea ampla "Texto do termo de uso de dados".
  - Aviso de atenção abaixo: "Sempre que alterar o texto do termo, informe também um novo identificador de versão para preservar o histórico dos aceites anteriores."
- Botão primário "Salvar campeonato".
```

---

## Resumo de Campos e Listas Fechadas (Checklist de Validação Visual)

| Elemento | Regra exata no código (`packages/domain/src/listas-fechadas.ts`) |
| --- | --- |
| **Faixas** | `Branca`, `Cinza`, `Amarela`, `Laranja`, `Verde` *(infantis)*, `Azul`, `Roxa`, `Marrom`, `Preta` |
| **Sexo** | `Masculino`, `Feminino` |
| **Academia** | Atalho `Vanguard` ou texto livre para outra academia |
| **Responsável** | Exigido se `< 18 anos` **na data do evento**; campos: Nome, Telefone, Parentesco (`Pai`, `Mãe`, `Outro` + descrição). **Sem CPF** |
| **Consulta (`/consulta`)** | Mostra **apenas**: Foto, Nome, Faixa, Status e Motivo da recusa (se recusada) + contato da organização |
| **Fora da v1** | Zero pagamento/taxa, zero categorias/absoluto/Gi-NoGi, zero chaves, zero conta de atleta, zero envio de e-mail/WhatsApp |
