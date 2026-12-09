# Vanguard Camp — Inscrição de Atletas (v1)

Data: 2026-12-09
Status: rascunho para aprovação

## 1. Intenção

O Vanguard Camp é o gerenciador de campeonatos de jiu-jitsu da Vanguard. A visão completa cobre cadastro, ficha de inscrição, montagem de chaves (confrontos), acompanhamento de resultados e aviso ao atleta de que sua luta está próxima.

Este será o **primeiro campeonato** organizado pela Vanguard com o sistema — não existe processo anterior a substituir. A v1 resolve só a **inscrição de atletas**: coletar os dados de forma organizada, permitir que a organização aprove/recuse cada inscrição e que o atleta acompanhe o status.

Os dados coletados (faixa, peso, sexo, idade, equipe) serão a base para a montagem de chaves em versões futuras, por isso devem ser estruturados (não texto livre onde houver lista fechada).

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos (v1)**
- Atleta (da Vanguard ou convidado de outra academia) se inscreve sozinho por um link público.
- Se o atleta for menor de idade, a ficha exige os dados do responsável.
- Toda inscrição entra como **pendente** e só vale após aprovação manual da organização.
- Atleta consulta o status da própria inscrição informando telefone + data de nascimento.
- Admin lista, filtra, aprova, recusa (com motivo), edita inscrições.

**Não-objetivos (ficam para versões futuras)**
- Cálculo/atribuição de categoria (peso, idade, faixa), modalidade (gi/no-gi), absoluto.
- Montagem de chaves, resultados, aviso de luta próxima.
- Qualquer menção a pagamento ou taxa: nem integrado, nem controle manual de "pago", nem instruções ao atleta.
- Atleta editar a própria inscrição.
- Professor/academia inscrevendo alunos; contas de atleta com senha.
- Envio de e-mail/WhatsApp/SMS.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Expor dados pessoais (telefone, dados do responsável, dados de menores) a quem não é admin.
- Cadastro tão burocrático que o atleta desista no celular.

## 3. Usuários e fluxos

### 3.1 Atleta — inscrição (público)
1. Acessa o link de inscrição do campeonato (funciona bem no celular).
2. Se o prazo de inscrição já passou, vê mensagem "inscrições encerradas".
3. Preenche a ficha (seção 4) e envia a foto.
4. Se a data de nascimento indicar menor de 18 anos **na data do campeonato**, a seção "Responsável" aparece e se torna obrigatória.
5. Aceita o termo de uso de dados (LGPD); para menor, o aceite é feito em nome do responsável.
6. Ao enviar, vê confirmação: "Inscrição recebida — status: pendente", com instrução de como consultar depois.

### 3.2 Atleta — consulta (público)
1. Acessa a página de consulta, informa **telefone + data de nascimento**.
2. Se houver inscrição correspondente no campeonato, vê **apenas**: nome, foto, faixa, status e, se recusada, o motivo.
3. Se não houver, vê mensagem genérica ("nenhuma inscrição encontrada com esses dados") — sem indicar qual dos dois campos está errado.
4. Para corrigir dados, o atleta entra em contato com a organização (fora do sistema); a página mostra o contato da organização.

### 3.3 Admin (área restrita)
- Login com e-mail e senha (poucas pessoas; contas criadas manualmente, sem auto-cadastro).
- **Lista de inscrições** do campeonato com: foto, nome, academia, faixa, status, data de inscrição. Filtro por status e busca por nome.
- **Detalhe da inscrição**: todos os dados, incluindo responsável.
- **Ações**: aprovar; recusar (motivo obrigatório); editar qualquer campo (inclusive trocar foto).
- Uma inscrição recusada ou aprovada pode voltar a pendente/mudar de status pelo admin (correções de engano).
- **Excluir** inscrição (para pedidos de remoção de dados ou inscrições de teste/spam): exclusão definitiva, incluindo a foto, após confirmação. O registro de auditoria guarda só que houve exclusão, por quem e quando — sem os dados pessoais.
- **Campeonatos**: admin cria e edita campeonatos e marca qual está **ativo** (apenas um por vez).
- **Configuração do campeonato**: nome, data do evento, prazo de inscrição, contato da organização exibido ao atleta, versão/texto do termo de consentimento.
- **Exportar** a lista em CSV (para uso na organização das chaves enquanto o sistema não faz isso).

## 4. Dados da ficha

**Atleta** (todos obrigatórios salvo indicação)
| Campo | Observação |
|---|---|
| Nome completo | |
| Telefone | celular com DDD; usado como identificador na consulta |
| Data de nascimento | define menoridade; usada na consulta |
| Sexo | masculino / feminino |
| Faixa | lista fechada: branca, cinza, amarela, laranja, verde (infantis), azul, roxa, marrom, preta |
| Peso (kg) | número declarado pelo atleta, uma casa decimal |
| Academia/equipe | "Vanguard" como opção pronta, ou texto livre com o nome de outra academia |
| E-mail | opcional |
| Foto | imagem do rosto (jpg/png/webp), até 5 MB; redimensionada no servidor |

**Responsável** (obrigatório apenas para menor)
| Campo | Observação |
|---|---|
| Nome completo | |
| Telefone | |
| Parentesco | pai, mãe, outro (texto) |

**Controle** (preenchido pelo sistema/admin)
- status: pendente | aprovada | recusada
- motivo da recusa (obrigatório se recusada)
- data de criação, data da última alteração e quem alterou

## 5. Regras

- **Duplicidade**: no mesmo campeonato, não pode haver duas inscrições **pendentes ou aprovadas** com o mesmo telefone + data de nascimento. Ao tentar, o atleta é orientado a consultar a inscrição existente ou falar com a organização.
  - Inscrição **recusada não bloqueia**: o atleta pode fazer uma nova inscrição sozinho, que entra como pendente. A recusada continua no histórico do admin.
  - A consulta pública mostra a inscrição **mais recente** daquele telefone + data de nascimento.
  - Se o admin tentar reabrir uma recusada (voltar para pendente/aprovada) e já existir outra ativa com os mesmos dados, o sistema impede e avisa.
  - Consequência aceita: irmãos que compartilham o telefone do responsável se distinguem pela data de nascimento (gêmeos precisariam de telefones diferentes ou de ajuda do admin).
- **Prazo**: após o prazo de inscrição, o formulário público fecha; consulta continua aberta; admin continua podendo editar.
- **Privacidade**: dados completos só na área admin. A consulta pública nunca mostra telefone, data de nascimento, peso, e-mail nem dados do responsável. Fotos não ficam em URL pública permanente — servidas via URL assinada/temporária.
- **Proteção da consulta**: limitar tentativas por IP (ex.: 10 por minuto) para dificultar varredura de telefone+data.
- **Campeonatos**: o modelo de dados suporta vários campeonatos (inscrição pertence a um campeonato). Os links públicos são fixos (`/inscricao` e `/consulta`) e sempre apontam para o campeonato ativo; sem campeonato ativo, mostram "nenhum campeonato com inscrições abertas".
- **Consentimento (LGPD)**: o texto do termo é fornecido pela organização e configurado no campeonato (o sistema traz um texto provisório). Cada inscrição guarda a data/hora do aceite e a versão do termo aceito; para menor, registra que o aceite foi feito pelo responsável informado.

## 6. Abordagens consideradas

| | Abordagem | Prós | Contras |
|---|---|---|---|
| **A (escolhida)** | Next.js + Supabase (Postgres, Storage, Auth), deploy na Vercel | Mais rápido para colocar no ar; foto, banco e login do admin prontos; plano gratuito; base boa para chaves/resultados depois | Acoplamento ao Supabase (mitigado: é Postgres) |
| B | API separada (.NET/Java/Node) + React + Postgres + storage | Controle total, padrão corporativo | Muito mais trabalho na v1 (login, upload, deploy) |
| C | Google Forms/Tally + planilha | No ar em uma tarde | Não atende consulta por telefone+data, aprovação com motivo, nem serve de base para chaves |

Escolhida **A**, por decisão do usuário (que também era a recomendação).

## 7. Decisões de "como" já tomadas

- Next.js (App Router) + TypeScript, Supabase (Postgres, Storage para fotos, Auth só para admins), deploy na Vercel.
- Interface em português do Brasil, mobile-first no formulário e na consulta.
- Consulta sem conta/senha: telefone + data de nascimento.
- Sem envio de e-mail/mensagens na v1.

## 8. Deixado para quem implementar

- Biblioteca de UI/estilo, validação de formulário, estrutura de pastas.
- Formato de armazenamento do telefone (normalizar para só dígitos é o esperado).
- Mecanismo de rate limit e de URL assinada para fotos.
- Como as políticas de acesso (RLS) do Supabase garantem que o público só insere inscrições e só lê o resumo da consulta.
- Testes: cobrir ao menos regras de menoridade, duplicidade, prazo e o que a consulta pública expõe.

## 9. Marcadas como decisão minha (Claude) — revisar

- Menoridade calculada na **data do evento**, não na data da inscrição.
- Lista de faixas incluindo as infantis.
- Peso declarado em kg com uma casa decimal.
- Responsável: nome, telefone e parentesco, **sem CPF**.
- Termo de consentimento LGPD no formulário.
- Exportação CSV no admin.
- Rate limit na consulta e fotos via URL temporária.
- Admin pode mudar status em qualquer direção (corrigir engano).
- Admin pode excluir inscrição definitivamente (com a foto); auditoria guarda só o fato da exclusão. Sem política automática de retenção na v1.
- Vários campeonatos com um único ativo; links públicos fixos apontando para o ativo.
- Termo LGPD configurável por campeonato; aceite guardado com data/hora e versão.
