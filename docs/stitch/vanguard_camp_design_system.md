---
name: "Vanguard Camp — Athletic Matside"
description: "High-contrast athletic design system for Vanguard Camp Jiu-Jitsu championship registration and administration, anchored in Vanguard's black, white, and crimson identity."
---

## Overview

Vanguard Camp é o sistema oficial de inscrição e gestão de campeonatos de Jiu-Jitsu da academia Vanguard. A linguagem visual une a sobriedade disciplinada do tatame com a clareza funcional de um produto esportivo moderno: fundo claro de leitura rápida sob luz intensa de ginásio, tipografia geométrica firme e o vermelho carmesim da marca Vanguard reservado para ações principais, alertas críticos e destaques do evento.

O público é composto por atletas (incluindo crianças e adolescentes acompanhados de responsáveis legais) acessando pelo celular, e pela equipe organizadora operando em desktop. A hierarquia visual prioriza escaneabilidade imediata, campos com rótulos sempre visíveis e diferenciação inequívoca de status.

## Colors

A paleta parte do emblema da Vanguard: preto profundo para autoridade e texto de alto contraste, branco puro para cartões elevados e o vermelho carmesim (`#B91C1C`) como cor primária de ação. Cores semânticas de status (Pendente, Aprovada, Recusada) e cores das faixas oficiais de Jiu-Jitsu são definidas como tokens dedicados para que nenhuma cor arbitrária seja usada nas telas.

- **Primary (`#93000B` / `#B91C1C`):** Botões primários, estados ativos e identificação da marca Vanguard.
- **Neutral Surfaces:** Superfícies claras em camadas tonais suaves (`#FCF8FB` → `#FFFFFF`) para destacar cartões e formulários sem peso visual excessivo.
- **Status Semânticos:** Âmbar para *Pendente*, verde esmeralda para *Aprovada* e vermelho erro para *Recusada*, sempre acompanhados de ícone e rótulo textual.

```yaml
colors:
  brand-black: "#111315"
  brand-red: "#B91C1C"
  status-pending: "#B45309"
  status-pending-bg: "#FEF3C7"
  status-pending-fg: "#78350F"
  status-approved: "#15803D"
  status-approved-bg: "#DCFCE7"
  status-approved-fg: "#14532D"
  status-rejected: "#BA1A1A"
  status-rejected-bg: "#FFDAD6"
  status-rejected-fg: "#7F1D1D"
  belt-branca: "#F8FAFC"
  belt-cinza: "#94A3B8"
  belt-amarela: "#EAB308"
  belt-laranja: "#EA580C"
  belt-verde: "#16A34A"
  belt-azul: "#2563EB"
  belt-roxa: "#7C3AED"
  belt-marrom: "#78350F"
  belt-preta: "#18181B"
  light:
    primary: "#93000B"
    on-primary: "#FFFFFF"
    primary-container: "#B91C1C"
    on-primary-container: "#FFCDC7"
    secondary: "#9F3F37"
    on-secondary: "#FFFFFF"
    secondary-container: "#FF897D"
    on-secondary-container: "#76211C"
    tertiary: "#00497F"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#0061A6"
    on-tertiary-container: "#C1DBFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FCF8FB"
    on-background: "#1B1B1D"
    surface: "#FCF8FB"
    surface-dim: "#DCD9DC"
    surface-bright: "#FCF8FB"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F3F5"
    surface-container: "#F0EDEF"
    surface-container-high: "#EAE7EA"
    surface-container-highest: "#E5E1E4"
    on-surface: "#1B1B1D"
    surface-variant: "#FFDAD6"
    on-surface-variant: "#5B403D"
    outline: "#8F6F6C"
    outline-variant: "#E4BEB9"
    inverse-surface: "#303032"
    inverse-on-surface: "#F3F0F2"
    inverse-primary: "#FFB4AB"
  dark:
    primary: "#FFB4AB"
    on-primary: "#690005"
    primary-container: "#B91C1C"
    on-primary-container: "#FFCDC7"
    secondary: "#FFB4AB"
    on-secondary: "#61110F"
    secondary-container: "#802822"
    on-secondary-container: "#FF9A8E"
    tertiary: "#A0CAFF"
    on-tertiary: "#003259"
    tertiary-container: "#0061A6"
    on-tertiary-container: "#C1DBFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131315"
    on-background: "#E5E1E4"
    surface: "#131315"
    surface-dim: "#131315"
    surface-bright: "#39393B"
    surface-container-lowest: "#0E0E10"
    surface-container-low: "#1B1B1D"
    surface-container: "#1F1F21"
    surface-container-high: "#2A2A2C"
    surface-container-highest: "#353437"
    on-surface: "#E5E1E4"
    surface-variant: "#5B403D"
    on-surface-variant: "#E4BEB9"
    outline: "#AB8985"
    outline-variant: "#5B403D"
    inverse-surface: "#E5E1E4"
    inverse-on-surface: "#303032"
    inverse-primary: "#B91C1C"
```

## Typography

A tipografia combina **Red Hat Text** para títulos e cabeçalhos esportivos de presença geométrica, **Radio Canada Big** para rótulos de formulário, tabelas e textos corridos com excelente legibilidade no celular, e **Spline Sans Mono** para datas, pesos, versões de termo e contagens numéricas tabulares.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
```

## Layout & Spacing

O sistema adota uma escala estrita baseada em múltiplos de **4px** e **8px**. No fluxo público mobile (`390px`), o layout usa coluna única fluida com margens laterais de `16px` e espaçamento entre seções de `24px`, garantindo áreas de toque mínimas de `48px` de altura em todos os campos e botões. No painel administrativo desktop (`1440px`), o conteúdo ocupa um grid de 12 colunas com largura máxima de `1280px` e margens laterais de `32px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

A hierarquia visual usa **camadas tonais** combinadas com **bordas sutis de baixo contraste** (`outline-variant`), evitando sombras pesadas. O fundo da página (`surface`) recebe blocos de formulário e cartões em branco puro (`surface-container-lowest`) com borda de `1px` suave. Cartões de destaque do campeonato ou alertas condicionais (como a seção de Responsável Legal) usam preenchimento tonal leve (`surface-container-low` ou `surface-variant`) para separação imediata sem poluição visual.

## Shapes

Os cantos seguem uma geometria esportiva firme e funcional: raios moderados (`8px` a `12px`) em inputs, botões e cartões, equilibrando precisão técnica com acessibilidade tátil no celular. Badges de status e chips de seleção rápida utilizam formato pílula (`9999px`) para fácil distinção visual.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

As transições são rápidas e objetivas, sem efeitos decorativos. Mudanças de estado em botões, chips de faixa e seletores segmentados respondem em `120ms`, enquanto painéis condicionais e modais entram em `200ms` com desaceleração suave.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Idioma e Tom:** 100% Português do Brasil (pt-BR), direto, confiável e esportivo sem gírias excessivas.
- **Capitalização:** Sentence case em títulos, rótulos de campos e botões (ex.: *"Enviar inscrição"*, *"Dados do atleta"*).
- **Rótulos de Ação:** Verbos claros indicando o resultado (*"Enviar inscrição"*, *"Consultar status da inscrição"*, *"Aprovar inscrição"*).
- **Regra Estrita de Escopo:** Nunca mencionar preços, taxas, Pix, categorias de peso, Gi/No-Gi, chaves de luta, login de atleta ou envio automático de e-mail/WhatsApp.
- **Privacidade (LGPD):** Na consulta pública, exibir apenas foto, nome, faixa, status e motivo da recusa (quando recusada). Dados sensíveis ficam restritos ao painel administrativo.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
