import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "kkc.db");

function createDb(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  const schema = fs.readFileSync(path.join(process.cwd(), "lib", "schema.sql"), "utf8");
  db.exec(schema);
  // Lightweight migrations for columns added after first release.
  const orderCols = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
  if (!orderCols.some((c) => c.name === "idempotency_key")) {
    db.exec("ALTER TABLE orders ADD COLUMN idempotency_key TEXT");
    db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idempotency ON orders(idempotency_key)");
  }
  return db;
}

const globalForDb = globalThis as unknown as { __kkcDb?: Database.Database };
export const db = globalForDb.__kkcDb ?? (globalForDb.__kkcDb = createDb());
