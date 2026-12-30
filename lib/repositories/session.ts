import crypto from "node:crypto";
import { db } from "../db";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createSession(userId: number): string {
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  db.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(hashToken(token), userId, new Date(now.getTime() + SESSION_TTL_MS).toISOString(), now.toISOString());
  return token;
}

export function findSessionUserId(token: string): number | undefined {
  const row = db
    .prepare(
      `SELECT s.user_id AS user_id, s.expires_at AS expires_at
       FROM sessions s WHERE s.token_hash = ?`,
    )
    .get(hashToken(token)) as { user_id: number; expires_at: string } | undefined;
  if (!row) return undefined;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    return undefined;
  }
  return row.user_id;
}

export function destroySession(token: string): void {
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}
