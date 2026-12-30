"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getGuestCart, setGuestQuantity } from "@/lib/cart/local-storage";
import {
  getPublicProductsAction,
  removeCartItemAction,
  setCartQuantityAction,
  type PublicProduct,
} from "@/app/actions/cart";
import { formatBaht } from "@/lib/money";

export type CartLineView = {
  productId: number;
  name: string;
  slug: string;
  price: number;
  imagePath: string | null;
  categoryName: string;
  stock: number;
  quantity: number;
};

function toView(p: PublicProduct, quantity: number): CartLineView {
  return {
    productId: p.id,
    name: p.name_th,
    slug: p.slug,
    price: p.price_baht,
    imagePath: p.image_path,
    categoryName: p.category_name_th,
    stock: p.stock_quantity,
    quantity,
  };
}

/**
 * mode "server": lines and total come from the DB cart rendered on the server.
 * mode "guest": lines come from localStorage, products fetched on mount.
 */
export function CartView({
  mode,
  initialLines = [],
  serverTotal = 0,
}: {
  mode: "server" | "guest";
  initialLines?: CartLineView[];
  serverTotal?: number;
}) {
  const router = useRouter();
  const [guestLines, setGuestLines] = useState<CartLineView[]>([]);
  const [loading, setLoading] = useState(mode === "guest");
  const lines = mode === "server" ? initialLines : guestLines;

  useEffect(() => {
    if (mode !== "guest") return;
    void (async () => {
      const items = getGuestCart();
      if (items.length === 0) {
        setLoading(false);
        return;
      }
      const products = await getPublicProductsAction(items.map((i) => i.productId));
      const byId = new Map(products.map((p) => [p.id, p]));
      setGuestLines(
        items
          .map((i) => {
            const p = byId.get(i.productId);
            return p ? toView(p, Math.min(i.quantity, p.stock_quantity)) : null;
          })
          .filter((l): l is CartLineView => l !== null),
      );
      setLoading(false);
    })();
  }, [mode]);

  async function changeQty(productId: number, quantity: number) {
    if (mode === "guest") {
      setGuestQuantity(productId, quantity);
      setGuestLines((ls) =>
        ls
          .map((l) => (l.productId === productId ? { ...l, quantity } : l))
          .filter((l) => l.quantity > 0),
      );
    } else {
      await setCartQuantityAction(productId, quantity);
      router.refresh();
    }
  }

  async function remove(productId: number) {
    if (mode === "guest") {
      setGuestQuantity(productId, 0);
      setGuestLines((ls) => ls.filter((l) => l.productId !== productId));
    } else {
      await removeCartItemAction(productId);
      router.refresh();
    }
  }

  if (loading) return <p className="py-16 text-center text-muted">กำลังโหลดตะกร้า…</p>;
  if (lines.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">ตะกร้าของคุณว่างอยู่</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
        >
          ไปเลือกซื้อสินค้า
        </Link>
      </div>
    );
  }

  const total =
    mode === "server"
      ? serverTotal
      : lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-4">
        {lines.map((l) => (
          <li
            key={l.productId}
            className="flex items-center gap-4 rounded-card bg-card p-4 text-card-ink"
          >
            <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden bg-paper-2 text-sm text-ink/50">
              {l.imagePath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.imagePath} alt={l.name} className="h-full w-full object-cover" />
              ) : (
                l.categoryName
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${l.slug}`} className="font-semibold hover:underline">
                {l.name}
              </Link>
              <p className="num text-sm text-card-ink/60">{formatBaht(l.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeQty(l.productId, l.quantity - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-card-ink/20 transition-colors duration-150 hover:bg-card-ink/5"
                aria-label="ลดจำนวน"
              >
                −
              </button>
              <span className="num w-8 text-center">{l.quantity}</span>
              <button
                type="button"
                onClick={() => changeQty(l.productId, Math.min(l.quantity + 1, l.stock))}
                disabled={l.quantity >= l.stock}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-card-ink/20 transition-colors duration-150 hover:bg-card-ink/5 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="เพิ่มจำนวน"
              >
                +
              </button>
            </div>
            <span className="num w-24 text-right font-display font-bold">
              {formatBaht(l.price * l.quantity)}
            </span>
            <button
              type="button"
              onClick={() => remove(l.productId)}
              className="text-sm text-card-ink/60 hover:text-card-ink"
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-card bg-paper-3 p-5">
        <span className="font-semibold">รวมทั้งสิ้น</span>
        <span className="num font-display text-2xl font-bold">{formatBaht(total)}</span>
      </div>
      <Link
        href="/checkout"
        className="rounded-full bg-accent py-4 text-center font-display text-lg font-bold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
      >
        ไปชำระเงิน
      </Link>
    </div>
  );
}
