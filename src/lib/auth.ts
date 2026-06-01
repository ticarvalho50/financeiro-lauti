import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb } from "./db";
import { settings } from "./db/schema";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "finance_saver_session";
const SESSION_VALUE = "authenticated";

export async function verifyPassword(password: string): Promise<boolean> {
  const db = getDb();
  const row = await db
    .select()
    .from(settings)
    .where(eq(settings.key, "password_hash"))
    .get();

  if (row) {
    return bcrypt.compare(password, row.value);
  }

  const envPassword = process.env.AUTH_PASSWORD ?? "familia2026";
  return password === envPassword;
}

export async function setPasswordHash(password: string) {
  const hash = await bcrypt.hash(password, 10);
  const db = getDb();
  await db
    .insert(settings)
    .values({ key: "password_hash", value: hash })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: hash },
    });
}

export async function createSession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, SESSION_VALUE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value === SESSION_VALUE;
}
