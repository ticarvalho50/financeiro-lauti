import { getDb } from "../src/lib/db";
import {
  accounts,
  categories,
  transactions,
  budgets,
  goals,
  brokers,
  assets,
  positions,
  exchangeRates,
} from "../src/lib/db/schema";

const now = new Date().toISOString();
const month = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;

async function seed() {
  const db = getDb();

  const existing = await db.select().from(accounts).limit(1);
  if (existing.length > 0) {
    console.log("Banco já possui dados. Seed ignorado.");
    return;
  }

  const [contaCorrente] = await db
    .insert(accounts)
    .values({
      name: "Conta Conjunta Nubank",
      type: "checking",
      currency: "BRL",
      initialBalance: 15000,
      color: "#8b5cf6",
      createdAt: now,
    })
    .returning();

  await db.insert(accounts).values({
    name: "Poupança Reserva",
    type: "savings",
    currency: "BRL",
    initialBalance: 50000,
    color: "#22c55e",
    createdAt: now,
  });

  const cats = await db
    .insert(categories)
    .values([
      {
        name: "Salários",
        type: "income",
        incomeKind: "salary",
        color: "#22c55e",
        icon: "wallet",
      },
      {
        name: "Freelance / Extras",
        type: "income",
        incomeKind: "extra",
        color: "#3b82f6",
        icon: "sparkles",
      },
      { name: "Moradia", type: "expense", color: "#f97316", icon: "home" },
      { name: "Alimentação", type: "expense", color: "#eab308", icon: "utensils" },
      { name: "Transporte", type: "expense", color: "#3b82f6", icon: "car" },
      { name: "Lazer", type: "expense", color: "#ec4899", icon: "sparkles" },
      { name: "Investimentos", type: "expense", color: "#6366f1", icon: "trending-up" },
    ])
    .returning();

  const salario = cats.find((c) => c.name === "Salários")!;
  const extras = cats.find((c) => c.name === "Freelance / Extras")!;
  const moradia = cats.find((c) => c.name === "Moradia")!;
  const alimentacao = cats.find((c) => c.name === "Alimentação")!;

  await db.insert(transactions).values([
    {
      accountId: contaCorrente.id,
      categoryId: salario.id,
      date: `${month}-05`,
      description: "Salários família",
      amount: 25000,
      currency: "BRL",
      exchangeRate: 1,
      amountBrl: 25000,
      type: "income",
      createdAt: now,
    },
    {
      accountId: contaCorrente.id,
      categoryId: extras.id,
      date: `${month}-12`,
      description: "Projeto freelance",
      amount: 3500,
      currency: "BRL",
      exchangeRate: 1,
      amountBrl: 3500,
      type: "income",
      createdAt: now,
    },
    {
      accountId: contaCorrente.id,
      categoryId: extras.id,
      date: `${month}-20`,
      description: "Cashback e reembolsos",
      amount: 420,
      currency: "BRL",
      exchangeRate: 1,
      amountBrl: 420,
      type: "income",
      createdAt: now,
    },
    {
      accountId: contaCorrente.id,
      categoryId: moradia.id,
      date: `${month}-10`,
      description: "Aluguel",
      amount: 4500,
      currency: "BRL",
      exchangeRate: 1,
      amountBrl: 4500,
      type: "expense",
      createdAt: now,
    },
    {
      accountId: contaCorrente.id,
      categoryId: alimentacao.id,
      date: `${month}-15`,
      description: "Supermercado",
      amount: 1800,
      currency: "BRL",
      exchangeRate: 1,
      amountBrl: 1800,
      type: "expense",
      createdAt: now,
    },
  ]);

  await db.insert(budgets).values([
    { categoryId: moradia.id, month, limitBrl: 5000 },
    { categoryId: alimentacao.id, month, limitBrl: 2500 },
  ]);

  await db.insert(goals).values([
    {
      name: "Reserva de emergência (6 meses)",
      targetBrl: 180000,
      currentBrl: 65000,
      color: "#22c55e",
      createdAt: now,
    },
    {
      name: "Viagem em família 2027",
      targetBrl: 30000,
      currentBrl: 8500,
      deadline: "2027-01-15",
      color: "#3b82f6",
      createdAt: now,
    },
  ]);

  await db.insert(exchangeRates).values({
    fromCurrency: "USD",
    toCurrency: "BRL",
    rate: 5.65,
    date: new Date().toISOString().slice(0, 10),
  });

  const [xp] = await db.insert(brokers).values({ name: "XP Investimentos" }).returning();

  const [petr4] = await db
    .insert(assets)
    .values({
      brokerId: xp.id,
      type: "stock",
      symbol: "PETR4",
      name: "Petrobras PN",
      currency: "BRL",
    })
    .returning();

  const [mxrf11] = await db
    .insert(assets)
    .values({
      brokerId: xp.id,
      type: "fii",
      symbol: "MXRF11",
      name: "Maxi Renda FII",
      currency: "BRL",
    })
    .returning();

  await db.insert(assets).values({
    brokerId: xp.id,
    type: "cdb",
    symbol: null,
    name: "CDB 110% CDI",
    currency: "BRL",
  });

  const cdb = (await db.select().from(assets)).find((a) => a.type === "cdb")!;

  await db.insert(positions).values([
    {
      assetId: petr4.id,
      quantity: 200,
      avgCost: 36.5,
      currentPrice: 38.2,
      currency: "BRL",
      updatedAt: now,
    },
    {
      assetId: mxrf11.id,
      quantity: 150,
      avgCost: 10.2,
      currentPrice: 10.85,
      currency: "BRL",
      updatedAt: now,
    },
    {
      assetId: cdb.id,
      quantity: 1,
      avgCost: 25000,
      currentPrice: 26200,
      currency: "BRL",
      updatedAt: now,
    },
  ]);

  console.log("Seed concluído com sucesso!");
}

seed().catch(console.error);
