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
      className="rounded-lg bg-clay px-6 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-mute"
    >
      {soldOut ? "สินค้าหมด" : added ? "เพิ่มลงตะกร้าแล้ว" : "เพิ่มลงตะกร้า"}
    </button>
  );
}
