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
    <div className="container max-w-3xl py-14">
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight">
        คำสั่งซื้อของฉัน
      </h1>
      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">ยังไม่มีคำสั่งซื้อ</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
          >
            ไปเลือกซื้อสินค้า
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/account/orders/${o.order_number}`}
                className="block rounded-card bg-card p-5 text-card-ink transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="num font-display font-bold">{o.order_number}</span>
                  <span className="text-sm text-card-ink/60">
                    {new Date(o.created_at).toLocaleDateString("th-TH")}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{ORDER_STATUS_LABELS_TH[o.status] ?? o.status}</span>
                  <span className="text-card-ink/60">
                    {PAYMENT_STATUS_LABELS_TH[o.payment_status] ?? o.payment_status}
                  </span>
                  <span className="num font-display font-bold">
                    {formatBaht(o.total_baht)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
