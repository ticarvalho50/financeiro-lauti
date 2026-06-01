import { getDb } from "./db";
import {
  accounts,
  transactions,
  categories,
  positions,
  assets,
  goals,
  budgets,
} from "./db/schema";
import { eq, and, gte, lte, sql, asc } from "drizzle-orm";
import { currentMonth } from "./utils";

export async function getAccountBalances() {
  const db = getDb();
  const accs = await db.select().from(accounts);
  const txs = await db.select().from(transactions);

  return accs.map((acc) => {
    let balance = acc.initialBalance;
    for (const tx of txs) {
      if (tx.accountId === acc.id) {
        if (tx.type === "income") balance += tx.amountBrl;
        else if (tx.type === "expense") balance -= tx.amountBrl;
        else if (tx.type === "transfer") balance -= tx.amountBrl;
      }
      if (tx.transferToAccountId === acc.id && tx.type === "transfer") {
        balance += tx.amountBrl;
      }
    }
    return { ...acc, balance };
  });
}

export async function getMonthlyFlow(month = currentMonth()) {
  const db = getDb();
  const [year, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = `${month}-${new Date(year, m, 0).getDate()}`;

  const txs = await db
    .select()
    .from(transactions)
    .where(and(gte(transactions.date, start), lte(transactions.date, end)));

  let income = 0;
  let expense = 0;
  for (const tx of txs) {
    if (tx.type === "income") income += tx.amountBrl;
    if (tx.type === "expense") expense += tx.amountBrl;
  }
  return { income, expense, balance: income - expense, month };
}

export async function getExpensesByCategory(month = currentMonth()) {
  const db = getDb();
  const [year, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = `${month}-${new Date(year, m, 0).getDate()}`;

  const rows = await db
    .select({
      categoryId: transactions.categoryId,
      categoryName: categories.name,
      color: categories.color,
      total: sql<number>`sum(${transactions.amountBrl})`,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.type, "expense"),
        gte(transactions.date, start),
        lte(transactions.date, end)
      )
    )
    .groupBy(transactions.categoryId);

  return rows.map((r) => ({
    name: r.categoryName ?? "Sem categoria",
    value: r.total ?? 0,
    color: r.color ?? "#64748b",
  }));
}

export async function getPortfolioSummary() {
  const db = getDb();
  const rows = await db
    .select({
      position: positions,
      asset: assets,
    })
    .from(positions)
    .innerJoin(assets, eq(positions.assetId, assets.id));

  let totalCost = 0;
  let totalValue = 0;
  const byType: Record<string, number> = {};

  for (const { position, asset } of rows) {
    const cost = position.quantity * position.avgCost;
    const price = position.currentPrice ?? position.avgCost;
    const value = position.quantity * price;
    totalCost += cost;
    totalValue += value;
    byType[asset.type] = (byType[asset.type] ?? 0) + value;
  }

  return {
    totalCost,
    totalValue,
    profit: totalValue - totalCost,
    profitPercent: totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0,
    byType: Object.entries(byType).map(([type, value]) => ({ type, value })),
    positions: rows,
  };
}

export async function getTotalPatrimony() {
  const balances = await getAccountBalances();
  const portfolio = await getPortfolioSummary();
  const accountsTotal = balances.reduce((s, a) => s + a.balance, 0);
  return accountsTotal + portfolio.totalValue;
}

export async function getBudgetProgress(month = currentMonth()) {
  const db = getDb();
  const budgetRows = await db
    .select({
      budget: budgets,
      category: categories,
    })
    .from(budgets)
    .innerJoin(categories, eq(budgets.categoryId, categories.id))
    .where(eq(budgets.month, month));

  const expenses = await getExpensesByCategory(month);
  const expenseMap = new Map(expenses.map((e) => [e.name, e.value]));

  return budgetRows.map(({ budget, category }) => {
    const spent = expenseMap.get(category.name) ?? 0;
    const limit = budget.limitBrl;
    return {
      categoryId: category.id,
      categoryName: category.name,
      color: category.color,
      limit,
      spent,
      percent: limit > 0 ? Math.min((spent / limit) * 100, 100) : 0,
    };
  });
}

export async function getGoals() {
  const db = getDb();
  return db.select().from(goals);
}

function isSalaryCategory(
  name: string | null,
  incomeKind: string | null | undefined
) {
  if (incomeKind === "salary") return true;
  if (incomeKind === "extra") return false;
  if (!name) return false;
  const n = name.toLowerCase();
  return n.includes("salário") || n.includes("salario");
}

export async function getMonthlyIncomeBreakdown(month = currentMonth()) {
  const db = getDb();
  const [year, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = `${month}-${new Date(year, m, 0).getDate()}`;

  const rows = await db
    .select({
      tx: transactions,
      categoryName: categories.name,
      categoryColor: categories.color,
      incomeKind: categories.incomeKind,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.type, "income"),
        gte(transactions.date, start),
        lte(transactions.date, end)
      )
    )
    .orderBy(asc(transactions.date));

  let salary = 0;
  let extra = 0;
  const salaryByCategory: Record<string, { value: number; color: string }> = {};
  const extraByCategory: Record<string, { value: number; color: string }> = {};

  for (const { tx, categoryName, categoryColor, incomeKind } of rows) {
    const isSalary = isSalaryCategory(categoryName, incomeKind);
    const catLabel = categoryName ?? "Sem categoria";
    const color = categoryColor ?? (isSalary ? "#22c55e" : "#3b82f6");

    if (isSalary) {
      salary += tx.amountBrl;
      if (!salaryByCategory[catLabel]) {
        salaryByCategory[catLabel] = { value: 0, color };
      }
      salaryByCategory[catLabel].value += tx.amountBrl;
    } else {
      extra += tx.amountBrl;
      if (!extraByCategory[catLabel]) {
        extraByCategory[catLabel] = { value: 0, color };
      }
      extraByCategory[catLabel].value += tx.amountBrl;
    }
  }

  const recent = rows
    .slice(-8)
    .reverse()
    .map(({ tx, categoryName, incomeKind }) => ({
      id: tx.id,
      description: tx.description,
      amountBrl: tx.amountBrl,
      date: tx.date,
      categoryName: categoryName ?? "Sem categoria",
      kind: isSalaryCategory(categoryName, incomeKind)
        ? ("salary" as const)
        : ("extra" as const),
    }));

  return {
    month,
    salary,
    extra,
    total: salary + extra,
    salaryByCategory: Object.entries(salaryByCategory).map(([name, v]) => ({
      name,
      value: v.value,
      color: v.color,
    })),
    extraByCategory: Object.entries(extraByCategory).map(([name, v]) => ({
      name,
      value: v.value,
      color: v.color,
    })),
    recent,
  };
}
