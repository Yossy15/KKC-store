import crypto from "node:crypto";
import { db } from "../db";
import { clearCart, listCart } from "./cart";
import { ALLOWED_TRANSITIONS } from "../order-status";
import type { CheckoutInput } from "../validation/checkout";

export type Order = {
  id: number;
  order_number: string;
  user_id: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  payment_status: "awaiting_review" | "confirmed" | "rejected";
  payment_method: string;
  subtotal_baht: number;
  shipping_fee_baht: number;
  total_baht: number;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_subdistrict: string | null;
  shipping_district: string | null;
  shipping_province: string | null;
  shipping_postal_code: string | null;
  payment_note: string | null;
  created_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  unit_price_baht: number;
  quantity: number;
  line_total_baht: number;
};

export class OutOfStockError extends Error {
  constructor(public productName: string) {
    super(`สินค้า ${productName} มีไม่เพียงพอ`);
  }
}

function orderNumber(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `KKC-${ymd}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/**
 * Create an order from the user's cart in one transaction:
 * revalidates stock, snapshots items, decrements stock, clears cart.
 * Idempotent via idempotency_key — a repeat returns the existing order number.
 */
export function createOrderFromCart(
  userId: number,
  input: CheckoutInput,
): { orderNumber: string } {
  const existing = db
    .prepare("SELECT order_number FROM orders WHERE idempotency_key = ?")
    .get(input.idempotencyKey) as { order_number: string } | undefined;
  if (existing) return { orderNumber: existing.order_number };

  const lines = listCart(userId);
  if (lines.length === 0) throw new Error("CART_EMPTY");

  const now = new Date().toISOString();
  const number = orderNumber();

  const create = db.transaction(() => {
    const subtotal = lines.reduce((s, l) => s + l.product.price_baht * l.quantity, 0);
    const total = subtotal; // shipping_fee_baht = 0 for now

    const orderResult = db
      .prepare(
        `INSERT INTO orders (
          order_number, user_id, status, payment_status, payment_method,
          subtotal_baht, shipping_fee_baht, total_baht,
          shipping_name, shipping_phone, shipping_address,
          shipping_subdistrict, shipping_district, shipping_province, shipping_postal_code,
          payment_note, idempotency_key, created_at, updated_at
        ) VALUES (?, ?, 'pending', 'awaiting_review', 'bank_transfer_promptpay',
          ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        number,
        userId,
        subtotal,
        total,
        input.shippingName,
        input.shippingPhone,
        input.shippingAddress,
        input.shippingSubdistrict || null,
        input.shippingDistrict || null,
        input.shippingProvince || null,
        input.shippingPostalCode || null,
        input.paymentNote || null,
        input.idempotencyKey,
        now,
        now,
      );
    const orderId = Number(orderResult.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, unit_price_baht, quantity, line_total_baht)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const decStock = db.prepare(
      "UPDATE products SET stock_quantity = stock_quantity - ?, updated_at = ? WHERE id = ? AND stock_quantity >= ?",
    );
    for (const l of lines) {
      if (l.quantity > l.product.stock_quantity) throw new OutOfStockError(l.product.name_th);
      insertItem.run(
        orderId,
        l.product_id,
        l.product.name_th,
        l.product.price_baht,
        l.quantity,
        l.product.price_baht * l.quantity,
      );
      const r = decStock.run(l.quantity, now, l.product_id, l.quantity);
      if (r.changes !== 1) throw new OutOfStockError(l.product.name_th);
    }

    db.prepare(
      "INSERT INTO order_status_history (order_id, from_status, to_status, note, created_at) VALUES (?, NULL, 'pending', NULL, ?)",
    ).run(orderId, now);
    clearCart(userId);
  });

  try {
    create();
  } catch (err) {
    // Unique idempotency_key hit mid-transaction: return the existing order.
    const existing = db
      .prepare("SELECT order_number FROM orders WHERE idempotency_key = ?")
      .get(input.idempotencyKey) as { order_number: string } | undefined;
    if (existing) return { orderNumber: existing.order_number };
    throw err;
  }
  return { orderNumber: number };
}

export function getOrderWithItems(orderNumber: string, userId: number) {
  const order = db
    .prepare("SELECT * FROM orders WHERE order_number = ? AND user_id = ?")
    .get(orderNumber, userId) as Order | undefined;
  if (!order) return undefined;
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ?")
    .all(order.id) as OrderItem[];
  const history = db
    .prepare("SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id")
    .all(order.id) as {
    id: number;
    from_status: string | null;
    to_status: string;
    note: string | null;
    created_at: string;
  }[];
  return { order, items, history };
}

export function listOrdersForUser(userId: number): Order[] {
  return db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Order[];
}

export type AdminOrderRow = Order & { customer_email: string; customer_name: string };

export function listOrdersAdmin(filter?: {
  status?: string;
  paymentStatus?: string;
}): AdminOrderRow[] {
  const where: string[] = [];
  const params: string[] = [];
  if (filter?.status) {
    where.push("o.status = ?");
    params.push(filter.status);
  }
  if (filter?.paymentStatus) {
    where.push("o.payment_status = ?");
    params.push(filter.paymentStatus);
  }
  const sql = `
    SELECT o.*, u.email AS customer_email, u.name AS customer_name
    FROM orders o JOIN users u ON u.id = o.user_id
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY o.created_at DESC
  `;
  return db.prepare(sql).all(...params) as AdminOrderRow[];
}

export function getOrderAdmin(orderId: number) {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Order | undefined;
  if (!order) return undefined;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId) as OrderItem[];
  const history = db
    .prepare("SELECT h.*, u.name AS changed_by_name FROM order_status_history h LEFT JOIN users u ON u.id = h.changed_by_user_id WHERE h.order_id = ? ORDER BY h.id")
    .all(orderId) as {
    id: number;
    from_status: string | null;
    to_status: string;
    changed_by_user_id: number | null;
    changed_by_name: string | null;
    note: string | null;
    created_at: string;
  }[];
  const reviews = db
    .prepare("SELECT * FROM payment_reviews WHERE order_id = ? ORDER BY id")
    .all(orderId) as {
    id: number;
    reviewed_by_user_id: number;
    decision: string;
    note: string | null;
    created_at: string;
  }[];
  const customer = db
    .prepare("SELECT id, email, name, phone FROM users WHERE id = ?")
    .get(order.user_id) as { id: number; email: string; name: string; phone: string | null };
  return { order, items, history, reviews, customer };
}

/** Confirm or reject a pending payment. Returns false if not reviewable. */
export function reviewPayment(
  orderId: number,
  adminId: number,
  decision: "confirmed" | "rejected",
  note?: string,
): boolean {
  const now = new Date().toISOString();
  const review = db.transaction(() => {
    const order = db.prepare("SELECT status, payment_status FROM orders WHERE id = ?").get(orderId) as
      | { status: string; payment_status: string }
      | undefined;
    if (!order || order.payment_status !== "awaiting_review" || order.status !== "pending") {
      return false;
    }
    db.prepare("UPDATE orders SET payment_status = ?, updated_at = ? WHERE id = ?").run(
      decision,
      now,
      orderId,
    );
    db.prepare(
      "INSERT INTO payment_reviews (order_id, reviewed_by_user_id, decision, note, created_at) VALUES (?, ?, ?, ?, ?)",
    ).run(orderId, adminId, decision, note || null, now);
    if (decision === "confirmed") {
      db.prepare("UPDATE orders SET status = 'paid', updated_at = ? WHERE id = ?").run(now, orderId);
      db.prepare(
        "INSERT INTO order_status_history (order_id, from_status, to_status, changed_by_user_id, note, created_at) VALUES (?, 'pending', 'paid', ?, ?, ?)",
      ).run(orderId, adminId, "ยืนยันการชำระเงินแล้ว", now);
    }
    return true;
  });
  return review();
}

/** Transition order status along ALLOWED_TRANSITIONS; cancelled orders restock. */
export function transitionOrderStatus(
  orderId: number,
  adminId: number,
  toStatus: string,
  note?: string,
): boolean {
  const now = new Date().toISOString();
  const run = db.transaction(() => {
    const order = db.prepare("SELECT status FROM orders WHERE id = ?").get(orderId) as
      | { status: string }
      | undefined;
    if (!order) return false;
    const allowed = ALLOWED_TRANSITIONS[order.status as keyof typeof ALLOWED_TRANSITIONS] ?? [];
    if (!(allowed as string[]).includes(toStatus)) return false;

    db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(toStatus, now, orderId);
    db.prepare(
      "INSERT INTO order_status_history (order_id, from_status, to_status, changed_by_user_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(orderId, order.status, toStatus, adminId, note || null, now);

    if (toStatus === "cancelled") {
      const items = db
        .prepare("SELECT product_id, quantity FROM order_items WHERE order_id = ? AND product_id IS NOT NULL")
        .all(orderId) as { product_id: number; quantity: number }[];
      const restock = db.prepare(
        "UPDATE products SET stock_quantity = stock_quantity + ?, updated_at = ? WHERE id = ?",
      );
      for (const i of items) restock.run(i.quantity, now, i.product_id);
    }
    return true;
  });
  return run();
}

export function adminStats() {
  const one = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  return {
    totalOrders: one("SELECT COUNT(*) AS n FROM orders"),
    pendingPayment: one("SELECT COUNT(*) AS n FROM orders WHERE payment_status = 'awaiting_review'"),
    paidOrders: one("SELECT COUNT(*) AS n FROM orders WHERE payment_status = 'confirmed'"),
    revenue: one("SELECT COALESCE(SUM(total_baht),0) AS n FROM orders WHERE payment_status = 'confirmed'"),
    totalProducts: one("SELECT COUNT(*) AS n FROM products"),
    lowStock: one("SELECT COUNT(*) AS n FROM products WHERE is_active = 1 AND stock_quantity <= 5"),
  };
}
