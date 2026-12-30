"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addGuestItem } from "@/lib/cart/local-storage";
import { addToCartAction } from "@/app/actions/cart";

export function AddToCartButton({
  productId,
  stock,
  isLoggedIn,
}: {
  productId: number;
  stock: number;
  isLoggedIn: boolean;
}) {
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const soldOut = stock <= 0;

  async function onClick() {
    if (isLoggedIn) {
      await addToCartAction(productId, 1);
      router.refresh();
    } else {
      addGuestItem(productId, 1);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={soldOut}
      className="rounded-full bg-accent px-8 py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2 disabled:cursor-not-allowed disabled:bg-paper-3 disabled:text-muted"
    >
      {soldOut ? "สินค้าหมด" : added ? "เพิ่มลงตะกร้าแล้ว" : "เพิ่มลงตะกร้า"}
    </button>
  );
}
