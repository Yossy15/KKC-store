import { db } from "../db";

export type User = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: "customer" | "admin";
  created_at: string;
};

export function findUserByEmail(email: string): (User & { password_hash: string }) | undefined {
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email) as
    | (User & { password_hash: string })
    | undefined;
}

export function findUserById(id: number): User | undefined {
  return db.prepare("SELECT id, email, name, phone, role, created_at FROM users WHERE id = ?").get(id) as
    | User
    | undefined;
}

export function createUser(input: {
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
}): User {
  const now = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO users (email, password_hash, name, phone, role, created_at, updated_at) VALUES (?, ?, ?, ?, 'customer', ?, ?)",
    )
    .run(input.email, input.passwordHash, input.name, input.phone ?? null, now, now);
  return findUserById(Number(result.lastInsertRowid))!;
}
