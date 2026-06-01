# Financeiro LauTi — Design Spec

**Date:** 2026-06-01  
**Status:** Approved

## Goal

Aplicação local para a família organizar finanças do dia a dia e investimentos (Brasil clássico), com dashboard unificado, multi-moeda consolidada em BRL, lançamento manual e importação CSV/OFX.

## Decisions (from brainstorming)

| Topic | Choice |
|-------|--------|
| Scope | Finanças + investimentos (mesmo peso) |
| Acesso | Login único, família compartilha tudo |
| Lançamentos | Manual + importação CSV/OFX |
| Moeda | BRL base + outras com taxa → consolidado BRL |
| Investimentos | CDB, Tesouro, ações, FIIs, fundos |
| Deploy | Local neste PC; evolução para LAN (0.0.0.0) |

## Architecture

- **Next.js 15** (App Router) full-stack
- **SQLite** em `data/financeiro.db` via **Drizzle ORM**
- **Server Actions** para mutações; API routes para upload de import
- **Auth:** senha única (hash bcrypt), cookie de sessão
- **UI:** Tailwind + shadcn/ui + Recharts + Framer Motion

## Data Model

### Finanças

- `accounts` — nome, tipo (checking, savings, credit, investment_cash), currency, saldo inicial
- `categories` — nome, tipo (income, expense), ícone/cor
- `transactions` — account_id, category_id, date, description, amount, currency, exchange_rate, amount_brl, type (income, expense, transfer)
- `budgets` — category_id, month (YYYY-MM), limit_brl
- `goals` — nome, target_brl, current_brl, deadline opcional

### Investimentos

- `brokers` — nome
- `assets` — broker_id, type (cdb, treasury, stock, fii, fund), symbol, name, currency
- `positions` — asset_id, quantity, avg_cost, currency, current_price opcional
- `investment_transactions` — asset_id, date, type (buy, sell, dividend), quantity, price, fees, currency, amount_brl

### Compartilhado

- `exchange_rates` — from_currency, to_currency (BRL), rate, date
- `imports` — filename, status, rows_imported, created_at

## MVP Features

1. **Dashboard** — patrimônio BRL, fluxo do mês, gastos por categoria, alocação investimentos
2. **Transações** — CRUD, filtros, transferências
3. **Orçamento** — limites mensais + progresso
4. **Metas** — alvos e percentual
5. **Investimentos** — posições, alocação %, P&L simples
6. **Importar** — CSV preview e persistência
7. **Configurações** — contas, categorias, câmbio, senha

## UI

- Sidebar: Dashboard, Transações, Orçamento, Investimentos, Metas, Importar, Configurações
- Tema escuro padrão + toggle claro; acentos verde/azul
- Layout responsivo

## Security

- Dados apenas em disco local
- Senha em `.env` ou definida no primeiro acesso
- Sessão httpOnly cookie

## Out of Scope (v1)

- Open Finance / APIs bancárias automáticas
- Cotação tempo real B3
- Múltiplos perfis de usuário
- Cripto, imóveis

## LAN (fase 2)

`npm run start:lan` — Next em `0.0.0.0:3000`, mesma senha, firewall da rede local.
