"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../db";
import { transactions } from "../db/schema";
import { toAmountBrl, nowISO, todayISO } from "../utils";
import { eq } from "drizzle-orm";

export async function createTransactionAction(formData: FormData) {
  const db = getDb();
  const type = String(formData.get("type"));
  const accountId = Number(formData.get("accountId"));
  const categoryId = formData.get("categoryId")
    ? Number(formData.get("categoryId"))
    : null;
  const transferToAccountId = formData.get("transferToAccountId")
    ? Number(formData.get("transferToAccountId"))
    : null;
  const date = String(formData.get("date") || todayISO());
  const description = String(formData.get("description"));
  const amount = Math.abs(Number(formData.get("amount")));
  const currency = String(formData.get("currency") || "BRL");
  const exchangeRate = Number(formData.get("exchangeRate") || 1);
  const amountBrl = toAmountBrl(amount, currency, exchangeRate);

  await db.insert(transactions).values({
    accountId,
    categoryId,
    transferToAccountId,
    date,
    description,
    amount,
    currency,
    exchangeRate,
    amountBrl,
    type,
    createdAt: nowISO(),
  });

  revalidatePath("/");
  revalidatePath("/transacoes");
  revalidatePath("/orcamento");
}

export async function deleteTransactionAction(id: number) {
  const db = getDb();
  await db.delete(transactions).where(eq(transactions.id, id));
  revalidatePath("/");
  revalidatePath("/transacoes");
}
