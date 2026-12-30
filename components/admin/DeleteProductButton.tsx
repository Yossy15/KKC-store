"use client";

import { useTransition } from "react";
import { deleteProductAction } from "@/app/actions/admin";

export function DeleteProductButton({ productId, name }: { productId: number; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm(`ลบสินค้า "${name}" ถาวร? คำสั่งซื้อเก่าจะยังแสดงชื่อสินค้าอยู่`)) {
          startTransition(() => deleteProductAction(productId));
        }
      }}
      className="rounded-full border border-error px-4 py-2 text-sm font-semibold text-error disabled:opacity-50"
    >
      {pending ? "กำลังลบ..." : "ลบสินค้า"}
    </button>
  );
}
