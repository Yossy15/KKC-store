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

  if (loading) return <p className="py-16 text-center text-mute">กำลังโหลดตะกร้า...</p>;
  if (lines.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-mute">ตะกร้าของคุณว่างอยู่</p>
        <Link href="/" className="mt-4 inline-block text-clay underline">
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
            className="flex items-center gap-4 rounded-xl border border-sand bg-white p-4"
          >
            <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-sand/60 text-lg text-mute">
              {l.imagePath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.imagePath} alt={l.name} className="h-full w-full rounded-lg object-cover" />
              ) : (
                l.categoryName
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${l.slug}`} className="font-medium hover:underline">
                {l.name}
              </Link>
              <p className="text-sm text-mute">{formatBaht(l.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeQty(l.productId, l.quantity - 1)}
                className="h-8 w-8 rounded-lg border border-sand"
                aria-label="ลดจำนวน"
              >
                −
              </button>
              <span className="w-8 text-center">{l.quantity}</span>
              <button
                type="button"
                onClick={() => changeQty(l.productId, Math.min(l.quantity + 1, l.stock))}
                disabled={l.quantity >= l.stock}
                className="h-8 w-8 rounded-lg border border-sand disabled:opacity-40"
                aria-label="เพิ่มจำนวน"
              >
                +
              </button>
            </div>
            <span className="w-24 text-right font-semibold">
              {formatBaht(l.price * l.quantity)}
            </span>
            <button
              type="button"
              onClick={() => remove(l.productId)}
              className="text-sm text-mute hover:text-clay"
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-xl bg-ink p-5 text-cream">
        <span>รวมทั้งสิ้น</span>
        <span className="text-xl font-bold">{formatBaht(total)}</span>
      </div>
      <p className="text-center text-sm text-mute">
        ระบบชำระเงินจะเปิดให้บริการในเร็วๆ นี้
      </p>
    </div>
  );
}
