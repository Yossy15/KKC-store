"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  clearSessionCookie,
  getSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";
import { createUser, findUserByEmail } from "@/lib/repositories/user";
import { createSession, destroySession } from "@/lib/repositories/session";

export type AuthFormState = { error?: string };

const credentialsSchema = z.object({
  email: z
    .string({ error: "กรุณากรอกอีเมล" })
    .trim()
    .min(1, "กรุณากรอกอีเมล")
    .email("รูปแบบอีเมลไม่ถูกต้อง")
    .max(200, "อีเมลยาวเกินไป"),
  password: z
    .string({ error: "กรุณากรอกรหัสผ่าน" })
    .min(1, "กรุณากรอกรหัสผ่าน")
    .max(200, "รหัสผ่านยาวเกินไป"),
});

const registerSchema = credentialsSchema.extend({
  name: z
    .string({ error: "กรุณากรอกชื่อ" })
    .trim()
    .min(1, "กรุณากรอกชื่อ")
    .max(100, "ชื่อยาวเกินไป"),
  phone: z.preprocess(
    (v) => v ?? "",
    z.union([
      z.literal(""),
      z
        .string({ error: "รูปแบบเบอร์โทรไม่ถูกต้อง" })
        .trim()
        .regex(/^[0-9-]{9,12}$/, "รูปแบบเบอร์โทรไม่ถูกต้อง"),
    ]),
  ),
});

// Constant dummy hash so unknown emails cost the same bcrypt time as known ones.
const DUMMY_HASH = "$2b$10$XaRqJViT8ZdIUAr5jq2KGOS4GgvclCQqennPpCDB7rfS2kEF2O98y";

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  }
  const user = findUserByEmail(parsed.data.email.toLowerCase());
  const ok = verifyPassword(
    parsed.data.password,
    user?.password_hash ?? DUMMY_HASH,
  );
  if (!user || !ok) {
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }
  const token = createSession(user.id);
  await setSessionCookie(token);
  const next = formData.get("next");
  redirect(
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("\\")
      ? next
      : "/",
  );
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  }
  const email = parsed.data.email.toLowerCase();
  if (findUserByEmail(email)) {
    return { error: "อีเมลนี้ถูกใช้งานแล้ว" };
  }
  if (parsed.data.password.length < 8) {
    return { error: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }
  let user;
  try {
    user = createUser({
      email,
      name: parsed.data.name,
      phone: parsed.data.phone || undefined,
      passwordHash: hashPassword(parsed.data.password),
    });
  } catch {
    return { error: "อีเมลนี้ถูกใช้งานแล้ว" };
  }
  const token = createSession(user.id);
  await setSessionCookie(token);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const token = await getSessionToken();
  if (token) destroySession(token);
  await clearSessionCookie();
  redirect("/");
}
