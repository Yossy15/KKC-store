"use client";

import { useActionState, useState } from "react";
import { placeOrderAction, type CheckoutFormState } from "@/app/actions/checkout";
import { formatBaht } from "@/lib/money";
import type { CartLineView } from "@/components/cart/CartView";

const initial: CheckoutFormState = {};

const inputClass =
  "rounded-lg border border-sand bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay";

export function CheckoutForm({ lines, total }: { lines: CartLineView[]; total: number }) {
  const [state, formAction, pending] = useActionState(placeOrderAction, initial);
  const [idemKey] = useState(() => crypto.randomUUID());

  return (
    <form action={formAction} className="flex flex-col gap-8">
      <input type="hidden" name="idempotencyKey" value={idemKey} />

      <section>
        <h2 className="mb-4 text-lg font-semibold">สรุปสินค้า</h2>
        <ul className="flex flex-col gap-2 rounded-xl border border-sand bg-white p-4">
          {lines.map((l) => (
            <li key={l.productId} className="flex justify-between text-sm">
              <span>
                {l.name} × {l.quantity}
              </span>
              <span>{formatBaht(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between text-lg font-bold">
          <span>รวมทั้งสิ้น</span>
          <span>{formatBaht(total)}</span>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">ที่อยู่จัดส่ง</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            ชื่อผู้รับ
            <input name="shippingName" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            เบอร์โทรศัพท์
            <input name="shippingPhone" type="tel" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            รหัสไปรษณีย์
            <input name="shippingPostalCode" type="text" inputMode="numeric" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            ที่อยู่
            <textarea name="shippingAddress" required rows={2} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            แขวง/ตำบล
            <input name="shippingSubdistrict" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            เขต/อำเภอ
            <input name="shippingDistrict" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            จังหวัด
            <input name="shippingProvince" required className={inputClass} />
          </label>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">การชำระเงิน</h2>
        <p className="mb-3 text-sm text-mute">
          ชำระผ่านการโอนเงิน / พร้อมเพย์ — ระบบจะแสดงรายละเอียดบัญชีหลังยืนยันคำสั่งซื้อ
        </p>
        <label className="flex flex-col gap-1 text-sm">
          เลขที่อ้างอิงการโอน (ถ้ามี)
          <input name="paymentNote" className={inputClass} placeholder="เช่น เลขอ้างอิงจากธนาคาร" />
        </label>
      </section>

      {state.error && <p className="text-sm text-clay">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-clay px-6 py-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? "กำลังสั่งซื้อ..." : "ยืนยันคำสั่งซื้อ"}
      </button>
    </form>
  );
}
