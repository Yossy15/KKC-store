import { db } from "../db";
import type { Product } from "./product";

export type CartLine = {
  product_id: number;
  quantity: number;
  product: Product;
};

const CART_SELECT = `
  SELECT ci.product_id, ci.quantity, p.*, c.slug AS category_slug, c.name_th AS category_name_th
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  JOIN categories c ON c.id = p.category_id
  WHERE ci.user_id = ? AND p.is_active = 1
`;

export function listCart(userId: number): CartLine[] {
  const rows = db.prepare(CART_SELECT).all(userId) as (Product & {
    product_id: number;
    quantity: number;
  })[];
  return rows.map((r) => {
    const { product_id, quantity, ...product } = r;
    return { product_id, quantity, product };
  });
}

export function cartQuantity(userId: number, productId: number): number {
  const row = db
    .prepare("SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?")
    .get(userId, productId) as { quantity: number } | undefined;
  return row?.quantity ?? 0;
}

export function setCartItemQuantity(userId: number, productId: number, total: number): void {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO cart_items (user_id, product_id, quantity, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = excluded.quantity, updated_at = excluded.updated_at`,
  ).run(userId, productId, total, now, now);
}

export function setCartQuantity(userId: number, productId: number, quantity: number): void {
  if (quantity <= 0) {
    db.prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?").run(userId, productId);
    return;
  }
  db.prepare(
    "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE user_id = ? AND product_id = ?",
  ).run(quantity, new Date().toISOString(), userId, productId);
}

export function removeFromCart(userId: number, productId: number): void {
  db.prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?").run(userId, productId);
}

export function cartCount(userId: number): number {
  const row = db
    .prepare("SELECT COALESCE(SUM(quantity), 0) AS n FROM cart_items WHERE user_id = ?")
    .get(userId) as { n: number };
  return row.n;
}

/** Merge guest items into the user's cart, summing quantities capped at stock. */
export function mergeGuestCart(
  userId: number,
  items: { productId: number; quantity: number }[],
): void {
  const now = new Date().toISOString();
  const merge = db.transaction(() => {
    const stmt = db.prepare(
      `INSERT INTO cart_items (user_id, product_id, quantity, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = quantity + excluded.quantity, updated_at = excluded.updated_at`,
    );
    for (const item of items) {
      const product = db
        .prepare("SELECT stock_quantity FROM products WHERE id = ? AND is_active = 1")
        .get(item.productId) as { stock_quantity: number } | undefined;
      if (!product || product.stock_quantity <= 0) continue;
      stmt.run(userId, item.productId, Math.min(item.quantity, product.stock_quantity), now, now);
    }
    // Cap merged totals at stock.
    const rows = db
      .prepare(
        `SELECT ci.product_id, ci.quantity, p.stock_quantity
         FROM cart_items ci JOIN products p ON p.id = ci.product_id
         WHERE ci.user_id = ?`,
      )
      .all(userId) as { product_id: number; quantity: number; stock_quantity: number }[];
    const cap = db.prepare(
      "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE user_id = ? AND product_id = ?",
    );
    const del = db.prepare(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
    );
    for (const r of rows) {
      if (r.quantity > r.stock_quantity) {
        if (r.stock_quantity <= 0) del.run(userId, r.product_id);
        else cap.run(r.stock_quantity, now, userId, r.product_id);
      }
    }
  });
  merge();
}

export function clearCart(userId: number): void {
  db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(userId);
}
