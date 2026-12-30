"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createProductAction,
  updateProductAction,
  type AdminFormState,
} from "@/app/actions/admin";
import type { Category } from "@/lib/repositories/product";
import type { Product } from "@/lib/repositories/product";

const initial: AdminFormState = {};
const inputClass =
  "rounded-control border border-card-ink/20 bg-card px-3 py-2.5 text-card-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-card-ink";

type ProductFormProps = {
  categories: Category[];
  product?: Product;
};

export function ProductForm({ categories, product }: ProductFormProps) {
  const action = product ? updateProductAction : createProductAction;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} encType="multipart/form-data" className="flex max-w-xl flex-col gap-4">
      {product && <input type="hidden" name="id" value={product.id} />}
      <label className="flex flex-col gap-1 text-sm">
        ชื่อสินค้า
        <input name="name_th" required defaultValue={product?.name_th} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        หมวดหมู่
        <select name="category_id" required defaultValue={product?.category_id} className={inputClass}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_th}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm">
          ราคา (บาท)
          <input
            name="price_baht"
            type="number"
            min={0}
            required
            defaultValue={product?.price_baht}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          สต็อก
          <input
            name="stock_quantity"
            type="number"
            min={0}
            required
            defaultValue={product?.stock_quantity}
            className={inputClass}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        รายละเอียด
        <textarea
          name="description_th"
          rows={4}
          defaultValue={product?.description_th}
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        รูปสินค้า (JPG/PNG/WebP ไม่เกิน 2MB{product ? ", เว้นว่างถ้าไม่เปลี่ยน" : ""})
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" className={inputClass} />
      </label>
      {product && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_active"
            value="1"
            defaultChecked={product.is_active === 1}
            className="h-4 w-4"
          />
          เปิดขาย
        </label>
      )}
      {state.error && (
        <p className="rounded-card bg-card p-3 text-sm text-error">{state.error}</p>
      )}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2 disabled:opacity-50"
        >
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-full border border-card-ink/20 px-6 py-2.5 text-sm"
        >
          ยกเลิก
        </Link>
      </div>
    </form>
  );
}
