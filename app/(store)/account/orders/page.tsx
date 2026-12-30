import { connection } from "next/server";
import Link from "next/link";
import { requirePageUser } from "@/lib/auth/guards";
import { listOrdersForUser } from "@/lib/repositories/order";
import { ORDER_STATUS_LABELS_TH, PAYMENT_STATUS_LABELS_TH } from "@/lib/order-status";
import { formatBaht } from "@/lib/money";

export default async function OrdersPage() {
  await connection();
  const user = await requirePageUser("/account/orders");
  const orders = listOrdersForUser(user.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold">คำสั่งซื้อของฉัน</h1>
      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-mute">ยังไม่มีคำสั่งซื้อ</p>
          <Link href="/" className="mt-4 inline-block text-clay underline">
            ไปเลือกซื้อสินค้า
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/account/orders/${o.order_number}`}
                className="block rounded-xl border border-sand bg-white p-5 hover:border-mute"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{o.order_number}</span>
                  <span className="text-sm text-mute">
                    {new Date(o.created_at).toLocaleDateString("th-TH")}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{ORDER_STATUS_LABELS_TH[o.status] ?? o.status}</span>
                  <span className="text-mute">
                    {PAYMENT_STATUS_LABELS_TH[o.payment_status] ?? o.payment_status}
                  </span>
                  <span className="font-semibold">{formatBaht(o.total_baht)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
