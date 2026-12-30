import crypto from "node:crypto";
import { db } from "../db";
import { clearCart, listCart } from "./cart";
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
