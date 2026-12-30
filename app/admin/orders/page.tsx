import { connection } from "next/server";
import Link from "next/link";
import { listOrdersAdmin } from "@/lib/repositories/order";
import { ORDER_STATUS_LABELS_TH, ORDER_STATUSES, PAYMENT_STATUS_LABELS_TH } from "@/lib/order-status";
import { formatBaht } from "@/lib/money";

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  await connection();
  const { status, payment } = await searchParams;
  const orders = listOrdersAdmin({
    status: typeof status === "string" ? status : undefined,
    paymentStatus: typeof payment === "string" ? payment : undefined,
  });

  const btn = "rounded-full px-3 py-1.5 text-xs font-medium bg-paper-3 text-ink hover:bg-paper-2";
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/orders" className={btn}>ทั้งหมด</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={btn}>
            {ORDER_STATUS_LABELS_TH[s]}
          </Link>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <span className="text-muted">การชำระเงิน:</span>
        {Object.entries(PAYMENT_STATUS_LABELS_TH).map(([k, v]) => (
          <Link key={k} href={`/admin/orders?payment=${k}`} className={btn}>
            {v}
          </Link>
        ))}
      </div>
      <div className="overflow-x-auto rounded-card bg-card text-card-ink">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-ink/10 text-left text-card-ink/60">
              <th className="px-4 py-3">คำสั่งซื้อ</th>
              <th className="px-4 py-3">ลูกค้า</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3">ชำระเงิน</th>
              <th className="px-4 py-3">ยอดรวม</th>
              <th className="px-4 py-3">วันที่</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-card-ink/10 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o.id}`} className="num font-display font-bold text-card-ink underline">
                    {o.order_number}
                  </Link>
                </td>
                <td className="px-4 py-3">{o.customer_name}</td>
                <td className="px-4 py-3">{ORDER_STATUS_LABELS_TH[o.status] ?? o.status}</td>
                <td className="px-4 py-3">{PAYMENT_STATUS_LABELS_TH[o.payment_status] ?? o.payment_status}</td>
                <td className="num px-4 py-3">{formatBaht(o.total_baht)}</td>
                <td className="px-4 py-3 text-card-ink/60">{new Date(o.created_at).toLocaleDateString("th-TH")}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-card-ink/60">ไม่พบคำสั่งซื้อ</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
