"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import {
  cartQuantity,
  mergeGuestCart,
  removeFromCart,
  setCartItemQuantity,
  setCartQuantity,
} from "@/lib/repositories/cart";
import { db } from "@/lib/db";

const productIdSchema = z.number().int().positive();
const quantitySchema = z.number().int().min(0).max(99);

function stockOf(productId: number): number | undefined {
  const row = db
    .prepare("SELECT stock_quantity, is_active FROM products WHERE id = ?")
    .get(productId) as { stock_quantity: number; is_active: number } | undefined;
  return row && row.is_active === 1 ? row.stock_quantity : undefined;
}

export async function addToCartAction(productId: number, quantity = 1): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const pid = productIdSchema.parse(productId);
  const qty = quantitySchema.parse(quantity);
  const stock = stockOf(pid);
  if (stock === undefined || stock <= 0 || qty <= 0) return;
  const total = Math.min(cartQuantity(user.id, pid) + qty, stock);
  setCartItemQuantity(user.id, pid, total);
}

export async function setCartQuantityAction(productId: number, quantity: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const pid = productIdSchema.parse(productId);
  const qty = quantitySchema.parse(quantity);
  const stock = stockOf(pid);
  if (qty === 0) {
    removeFromCart(user.id, pid);
    return;
  }
  if (stock === undefined) return;
  setCartQuantity(user.id, pid, Math.min(qty, stock));
}

export async function removeCartItemAction(productId: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  removeFromCart(user.id, productIdSchema.parse(productId));
}

const guestItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
});

export async function mergeGuestCartAction(items: unknown): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  if (!Array.isArray(items)) return false;
  const merged = new Map<number, number>();
  for (const raw of items.slice(0, 200)) {
    const parsed = guestItemSchema.safeParse(raw);
    if (!parsed.success) continue;
    const { productId, quantity } = parsed.data;
    merged.set(productId, Math.min((merged.get(productId) ?? 0) + quantity, 99));
  }
  mergeGuestCart(user.id, [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity })));
  return true;
}

export type PublicProduct = {
  id: number;
  name_th: string;
  slug: string;
  price_baht: number;
  image_path: string | null;
  stock_quantity: number;
  category_name_th: string;
};

export async function getPublicProductsAction(ids: number[]): Promise<PublicProduct[]> {
  const parsed = z.array(z.number().int().positive()).max(100).safeParse(ids);
  if (!parsed.success || parsed.data.length === 0) return [];
  const placeholders = parsed.data.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT p.id, p.name_th, p.slug, p.price_baht, p.image_path, p.stock_quantity, c.name_th AS category_name_th
       FROM products p JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1 AND p.id IN (${placeholders})`,
    )
    .all(...parsed.data) as PublicProduct[];
}
