# FinanceSaver

**Local-first family finance platform** — day-to-day money management and Brazil-focused investments in one dashboard. Your data stays on your machine, not in the cloud.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## Why FinanceSaver?

Families often juggle spreadsheets or subscription apps that send sensitive data to third-party servers. **FinanceSaver** offers:

- **Privacy** — SQLite database stored locally (`data/finance-saver.db`)
- **Unified view** — accounts, budgets, goals, and investment portfolio
- **Built for Brazil** — BRL, USD, EUR; CDB, Treasury, stocks, FIIs, and funds
- **Extensible** — CSV import today; LAN access tomorrow

Track **salary vs extra income**, control spending, and grow wealth with clarity.

---

## Features

| Module | Description |
|--------|-------------|
| **Dashboard** | Net worth, monthly cash flow, salary vs side income, spending by category, portfolio allocation |
| **Transactions** | Income, expenses, transfers, multi-currency with FX rates |
| **Budget** | Monthly category limits with visual progress |
| **Investments** | Positions, simple P&L, manual price updates |
| **Goals** | Emergency fund, trips, savings targets with completion % |
| **Import** | Bank CSV (`date`, `description`, `amount`) |
| **Settings** | Accounts, categories (salary / extra income), FX, password |

---

## Tech stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS 4
- **UI:** Radix UI, Recharts, Framer Motion, light/dark theme
- **Backend:** Server Actions, API Routes
- **Data:** Drizzle ORM + better-sqlite3

---

## Quick start

```bash
git clone https://github.com/ticarvalho50/finance-saver.git
cd finance-saver
npm install
cp .env.example .env
npm run db:seed   # demo data (optional)
npm run dev
```

Open **http://localhost:3000** and sign in with the password from your `.env` file.

### LAN access (phone on home Wi‑Fi)

```bash
npm run dev:lan
# Visit http://<your-machine-ip>:3000
```

### Production

```bash
npm run build
npm run start
```

---

## Project structure

```
src/
  app/           # pages and routes
  components/    # UI and dashboard
  lib/
    db/          # Drizzle schema + SQLite
    finance.ts   # aggregations (net worth, income, budget)
data/            # finance-saver.db (local, not versioned)
```

---

## CSV import format

```csv
data,descricao,valor
2026-06-01,Supermarket,-150.00
2026-06-05,Salary,8500.00
```

Negative values are expenses; positive values follow the default type selected on import.

---

## Roadmap

- [ ] OFX import
- [ ] Automatic quotes (B3 / public APIs)
- [ ] Monthly PDF reports
- [ ] Optional Open Finance integration

---

## Contributing

Issues and PRs are welcome. [Open an issue](https://github.com/ticarvalho50/finance-saver/issues) for bugs or ideas.

---

## License

[MIT](LICENSE) — use, adapt, and share freely.

---

<p align="center">
  Built by <a href="https://github.com/ticarvalho50">@ticarvalho50</a>
</p>
