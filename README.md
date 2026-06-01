# Financeiro LauTi

**Controle financeiro familiar local-first** — finanças do dia a dia e investimentos no Brasil, em um único dashboard. Seus dados ficam no seu computador, sem nuvem.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## Por que este projeto?

Muitas famílias usam planilhas fragmentadas ou apps que exigem assinatura e enviam dados para servidores externos. O **Financeiro LauTi** resolve isso com:

- **Privacidade** — banco SQLite local (`data/financeiro.db`)
- **Visão unificada** — contas, orçamento, metas e carteira de investimentos
- **Foco Brasil** — BRL, USD, EUR; CDB, Tesouro, ações, FIIs e fundos
- **Pronto para evoluir** — importação CSV hoje; rede local amanhã

Ideal para quem quer **organizar patrimônio familiar** e ter clareza sobre **salários vs rendas extras**.

---

## Funcionalidades

| Módulo | O que faz |
|--------|-----------|
| **Dashboard** | Patrimônio total, fluxo do mês, salários vs rendas extras, gastos por categoria, alocação da carteira |
| **Transações** | Receitas, despesas, transferências, multi-moeda com câmbio |
| **Orçamento** | Limites mensais por categoria com alertas visuais |
| **Investimentos** | Posições, P&L simples, atualização manual de cotação |
| **Metas** | Reserva de emergência, viagens, objetivos com % de progresso |
| **Importar** | CSV do banco (`data`, `descricao`, `valor`) |
| **Configurações** | Contas, categorias (salário / renda extra), câmbio, senha |

---

## Stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS 4
- **UI:** Radix UI, Recharts, Framer Motion, tema claro/escuro
- **Backend:** Server Actions, API Routes
- **Dados:** Drizzle ORM + better-sqlite3

---

## Início rápido

```bash
git clone https://github.com/ticarvalho50/financeiro-lauti.git
cd financeiro-lauti
npm install
cp .env.example .env
npm run db:seed   # dados de demonstração (opcional)
npm run dev
```

Abra **http://localhost:3000** e use a senha definida em `.env` (padrão em `.env.example`).

### Rede local (acessar do celular em casa)

```bash
npm run dev:lan
# Acesse http://<IP-da-sua-máquina>:3000 na mesma Wi-Fi
```

### Produção

```bash
npm run build
npm run start
```

---

## Estrutura do projeto

```
src/
  app/           # páginas e rotas
  components/    # UI e dashboard
  lib/
    db/          # schema Drizzle + SQLite
    finance.ts   # agregações (patrimônio, receitas, orçamento)
data/            # financeiro.db (gerado localmente, não versionado)
```

---

## Importação CSV

Arquivo com cabeçalho:

```csv
data,descricao,valor
2026-06-01,Supermercado,-150.00
2026-06-05,Salário,8500.00
```

Valores negativos são tratados como despesa; positivos seguem o tipo padrão escolhido na importação.

---

## Roadmap

- [ ] Importação OFX
- [ ] Cotação automática (B3 / APIs públicas)
- [ ] Relatório mensal exportável (PDF)
- [ ] Open Finance (integração bancária opcional)

---

## Contribuindo

Issues e PRs são bem-vindos. Para bugs ou ideias, abra uma [issue](https://github.com/ticarvalho50/financeiro-lauti/issues).

---

## Licença

[MIT](LICENSE) — use, adapte e compartilhe livremente.

---

<p align="center">
  Desenvolvido por <a href="https://github.com/ticarvalho50">@ticarvalho50</a>
</p>
