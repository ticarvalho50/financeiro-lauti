"use server";

import { redirect } from "next/navigation";
import {
  verifyPassword,
  createSession,
  destroySession,
  setPasswordHash,
} from "../auth";

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const ok = await verifyPassword(password);
  if (!ok) {
    throw new Error("Senha incorreta");
  }
  await createSession();
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function changePasswordAction(formData: FormData) {
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const ok = await verifyPassword(current);
  if (!ok) throw new Error("Senha atual incorreta");
  if (next.length < 6) throw new Error("Nova senha deve ter ao menos 6 caracteres");
  await setPasswordHash(next);
}
