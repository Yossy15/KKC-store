import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getOrderAdmin } from "@/lib/repositories/order";
import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUS_LABELS_TH,
  ORDER_STATUSES,
  PAYMENT_STATUS_LABELS_TH,
} from "@/lib/order-status";
import { reviewPaymentAction, updateOrderStatusAction } from "@/app/actions/admin";
import { formatBaht } from "@/lib/money";

export default async function AdminOrderDetailPage({ params }: PageProps<"/admin/orders/[id]">) {
  await connection();
  const { id } = await params;
  const data = getOrderAdmin(Number(id));
  if (!data) notFound();
  const { order, items, history, reviews, customer } = data;

  const nextStatuses = (ALLOWED_TRANSITIONS[order.status as keyof typeof ALLOWED_TRANSITIONS] ??
    []) as string[];
  const canReview =
    order.payment_status === "awaiting_review" && order.status === "pending";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold">{order.order_number}</h2>
        <p className="text-sm text-muted">
          {customer.name} ({customer.email}) · {customer.phone ?? "ไม่มีเบอร์"} ·{" "}
          {new Date(order.created_at).toLocaleString("th-TH")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card bg-card p-6 text-card-ink">
          <h3 className="mb-3 font-semibold">สินค้า</h3>
          <ul className="flex flex-col gap-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between">
                <span>
                  {i.product_name} × {i.quantity}
                </span>
                <span className="num">{formatBaht(i.line_total_baht)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-card-ink/10 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-card-ink/60">ยอดสินค้า</span>
              <span className="num">{formatBaht(order.subtotal_baht)}</span>
            </div>
            <div className="num flex justify-between font-display font-bold">
              <span>รวมทั้งสิ้น</span>
              <span>{formatBaht(order.total_baht)}</span>
            </div>
          </div>
        </section>

        <section className="rounded-card bg-card p-6 text-card-ink">
          <h3 className="mb-3 font-semibold">จัดส่ง</h3>
          <p className="text-sm">
            {order.shipping_name} · {order.shipping_phone}
            <br />
            {order.shipping_address}
            {order.shipping_subdistrict ? ` ${order.shipping_subdistrict}` : ""}
            {order.shipping_district ? ` ${order.shipping_district}` : ""}
            {order.shipping_province ? ` ${order.shipping_province}` : ""}
            {order.shipping_postal_code ? ` ${order.shipping_postal_code}` : ""}
          </p>
          {order.payment_note && (
            <p className="mt-3 text-sm">
              <span className="text-card-ink/60">หมายเหตุการโอน: </span>
              {order.payment_note}
            </p>
          )}
        </section>
      </div>

      <section className="rounded-card bg-card p-6 text-card-ink">
        <h3 className="mb-3 font-semibold">การชำระเงิน</h3>
        <p className="text-sm">
          สถานะ: {PAYMENT_STATUS_LABELS_TH[order.payment_status] ?? order.payment_status} · คำสั่งซื้อ:{" "}
          {ORDER_STATUS_LABELS_TH[order.status] ?? order.status}
        </p>
        {canReview ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <form action={reviewPaymentAction.bind(null, order.id, "confirmed")}>
              <button className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2">
                ยืนยันได้รับเงิน
              </button>
            </form>
            <form
              action={reviewPaymentAction.bind(null, order.id, "rejected")}
              className="flex items-center gap-2"
            >
              <input
                name="note"
                required
                placeholder="เหตุผลที่ปฏิเสธ"
                className="rounded-control border border-card-ink/20 bg-card px-3 py-2 text-sm text-card-ink"
              />
              <button className="rounded-full border border-error px-4 py-2 text-sm font-semibold text-error">
                ปฏิเสธ
              </button>
            </form>
          </div>
        ) : (
          reviews.length > 0 && (
            <ul className="mt-3 text-sm text-card-ink/60">
              {reviews.map((r) => (
                <li key={r.id}>
                  {r.decision === "confirmed" ? "ยืนยัน" : "ปฏิเสธ"}
                  {r.note ? ` — ${r.note}` : ""} ({new Date(r.created_at).toLocaleString("th-TH")})
                </li>
              ))}
            </ul>
          )
        )}
      </section>

      <section className="rounded-card bg-card p-6 text-card-ink">
        <h3 className="mb-3 font-semibold">เปลี่ยนสถานะคำสั่งซื้อ</h3>
        {nextStatuses.length === 0 ? (
          <p className="text-sm text-card-ink/60">ไม่มีการเปลี่ยนสถานะที่ทำได้</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((s) => (
              <form
                key={s}
                action={updateOrderStatusAction.bind(null, order.id, s)}
                className="flex items-center gap-2"
              >
                <button className="rounded-full border border-card-ink/20 px-4 py-2 text-sm transition-colors duration-150 hover:bg-paper-2">
                  เปลี่ยนเป็น {ORDER_STATUS_LABELS_TH[s] ?? s}
                </button>
              </form>
            ))}
          </div>
        )}
        <p className="mt-2 text-xs text-card-ink/60">
          ตัวเลือกที่เป็นไปได้: {ORDER_STATUSES.map((s) => ORDER_STATUS_LABELS_TH[s]).join(", ")}
        </p>
      </section>

      <section className="rounded-card bg-card p-6 text-card-ink">
        <h3 className="mb-3 font-semibold">ประวัติ</h3>
        <ol className="flex flex-col gap-2 text-sm">
          {history.map((h) => (
            <li key={h.id}>
              {h.from_status ? `${ORDER_STATUS_LABELS_TH[h.from_status] ?? h.from_status} → ` : ""}
              {ORDER_STATUS_LABELS_TH[h.to_status] ?? h.to_status}
              {h.changed_by_name ? ` โดย ${h.changed_by_name}` : ""}
              {h.note ? ` — ${h.note}` : ""}
              <span className="text-card-ink/60"> ({new Date(h.created_at).toLocaleString("th-TH")})</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
