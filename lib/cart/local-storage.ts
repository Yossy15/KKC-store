"use client";

export type GuestCartItem = { productId: number; quantity: number };

const KEY = "kkc_cart";

export function getGuestCart(): GuestCartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const merged = new Map<number, number>();
    for (const i of parsed) {
      if (
        typeof i?.productId === "number" &&
        Number.isInteger(i.productId) &&
        typeof i?.quantity === "number" &&
        Number.isInteger(i.quantity) &&
        i.quantity > 0
      ) {
        merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.quantity);
      }
    }
    return [...merged.entries()].map(([productId, quantity]) => ({
      productId,
      quantity: Math.min(quantity, 99),
    }));
  } catch {
    return [];
  }
}

function save(items: GuestCartItem[]): void {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addGuestItem(productId: number, quantity = 1): void {
  const items = getGuestCart();
  const found = items.find((i) => i.productId === productId);
  if (found) found.quantity += quantity;
  else items.push({ productId, quantity });
  save(items);
}

export function setGuestQuantity(productId: number, quantity: number): void {
  const items = getGuestCart().filter((i) => i.productId !== productId);
  if (quantity > 0) items.push({ productId, quantity });
  save(items);
}

export function clearGuestCart(): void {
  localStorage.removeItem(KEY);
}
