"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../db";
import { accounts, categories, budgets, goals, brokers, assets, exchangeRates } from "../db/schema";
import { nowISO } from "../utils";
import { eq } from "drizzle-orm";

export async function createAccountAction(formData: FormData) {
  const db = getDb();
  await db.insert(accounts).values({
    name: String(formData.get("name")),
    type: String(formData.get("type")),
    currency: String(formData.get("currency") || "BRL"),
    initialBalance: Number(formData.get("initialBalance") || 0),
    color: String(formData.get("color") || "#22c55e"),
    createdAt: nowISO(),
  });
  revalidatePath("/configuracoes");
  revalidatePath("/");
}

export async function createCategoryAction(formData: FormData) {
  const db = getDb();
  const type = String(formData.get("type"));
  const incomeKindRaw = formData.get("incomeKind");
  const incomeKind =
    type === "income" && incomeKindRaw
      ? String(incomeKindRaw)
      : null;

  await db.insert(categories).values({
    name: String(formData.get("name")),
    type,
    incomeKind,
    icon: String(formData.get("icon") || "circle"),
    color: String(formData.get("color") || "#64748b"),
  });
  revalidatePath("/configuracoes");
  revalidatePath("/orcamento");
  revalidatePath("/");
}

export async function setBudgetAction(formData: FormData) {
  const db = getDb();
  const categoryId = Number(formData.get("categoryId"));
  const month = String(formData.get("month"));
  const limitBrl = Number(formData.get("limitBrl"));

  const existing = await db
    .select()
    .from(budgets)
    .where(eq(budgets.categoryId, categoryId))
    .then((rows) => rows.find((r) => r.month === month));

  if (existing) {
    await db
      .update(budgets)
      .set({ limitBrl })
      .where(eq(budgets.id, existing.id));
  } else {
    await db.insert(budgets).values({ categoryId, month, limitBrl });
  }
  revalidatePath("/orcamento");
}

export async function createGoalAction(formData: FormData) {
  const db = getDb();
  await db.insert(goals).values({
    name: String(formData.get("name")),
    targetBrl: Number(formData.get("targetBrl")),
    currentBrl: Number(formData.get("currentBrl") || 0),
    deadline: formData.get("deadline") ? String(formData.get("deadline")) : null,
    color: String(formData.get("color") || "#3b82f6"),
    createdAt: nowISO(),
  });
  revalidatePath("/metas");
}

export async function updateGoalProgressAction(formData: FormData) {
  const db = getDb();
  const id = Number(formData.get("id"));
  const currentBrl = Number(formData.get("currentBrl"));
  await db.update(goals).set({ currentBrl }).where(eq(goals.id, id));
  revalidatePath("/metas");
}

export async function createBrokerAction(formData: FormData) {
  const db = getDb();
  await db.insert(brokers).values({ name: String(formData.get("name")) });
  revalidatePath("/investimentos");
  revalidatePath("/configuracoes");
}

export async function createAssetAction(formData: FormData) {
  const db = getDb();
  const assetId = (
    await db
      .insert(assets)
      .values({
        brokerId: formData.get("brokerId") ? Number(formData.get("brokerId")) : null,
        type: String(formData.get("type")),
        symbol: formData.get("symbol") ? String(formData.get("symbol")) : null,
        name: String(formData.get("name")),
        currency: String(formData.get("currency") || "BRL"),
      })
      .returning({ id: assets.id })
  )[0].id;

  const { positions } = await import("../db/schema");
  await db.insert(positions).values({
    assetId,
    quantity: Number(formData.get("quantity")),
    avgCost: Number(formData.get("avgCost")),
    currentPrice: formData.get("currentPrice")
      ? Number(formData.get("currentPrice"))
      : null,
    currency: String(formData.get("currency") || "BRL"),
    updatedAt: nowISO(),
  });

  revalidatePath("/investimentos");
}

export async function updatePositionPriceAction(formData: FormData) {
  const db = getDb();
  const { positions } = await import("../db/schema");
  const id = Number(formData.get("id"));
  const currentPrice = Number(formData.get("currentPrice"));
  await db
    .update(positions)
    .set({ currentPrice, updatedAt: nowISO() })
    .where(eq(positions.id, id));
  revalidatePath("/investimentos");
  revalidatePath("/");
}

export async function setExchangeRateAction(formData: FormData) {
  const db = getDb();
  await db.insert(exchangeRates).values({
    fromCurrency: String(formData.get("fromCurrency")),
    toCurrency: "BRL",
    rate: Number(formData.get("rate")),
    date: String(formData.get("date") || new Date().toISOString().slice(0, 10)),
  });
  revalidatePath("/configuracoes");
}
