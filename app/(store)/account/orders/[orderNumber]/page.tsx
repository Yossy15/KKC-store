import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth/guards";
import { getOrderWithItems } from "@/lib/repositories/order";
import { ORDER_STATUS_LABELS_TH, PAYMENT_STATUS_LABELS_TH } from "@/lib/order-status";
import { BANK_INFO } from "@/lib/payment";
import { formatBaht } from "@/lib/money";

const card = "rounded-card bg-card p-6 text-card-ink";

export default async function OrderDetailPage({
  params,
}: PageProps<"/account/orders/[orderNumber]">) {
  await connection();
  const user = await requirePageUser("/account/orders");
  const { orderNumber } = await params;
  const data = getOrderWithItems(orderNumber, user.id);
  if (!data) notFound();
  const { order, items, history } = data;

  return (
    <div className="container max-w-3xl py-14">
      <Link href="/account/orders" className="text-sm text-muted hover:text-ink">
        ← คำสั่งซื้อทั้งหมด
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          {order.order_number}
        </h1>
        <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-ink">
          {ORDER_STATUS_LABELS_TH[order.status] ?? order.status}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">
        {PAYMENT_STATUS_LABELS_TH[order.payment_status] ?? order.payment_status} ·{" "}
        {new Date(order.created_at).toLocaleString("th-TH")}
      </p>

      <section className={`mt-8 ${card}`}>
        <h2 className="mb-3 font-display text-xl font-bold">สินค้า</h2>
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
        <dl className="mt-4 space-y-1 border-t border-card-ink/10 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-card-ink/60">ยอดสินค้า</dt>
            <dd className="num">{formatBaht(order.subtotal_baht)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-card-ink/60">ค่าส่ง</dt>
            <dd className="num">{formatBaht(order.shipping_fee_baht)}</dd>
          </div>
          <div className="num flex justify-between font-display text-lg font-bold">
            <dt>รวมทั้งสิ้น</dt>
            <dd>{formatBaht(order.total_baht)}</dd>
          </div>
        </dl>
      </section>

      <section className={`mt-6 ${card}`}>
        <h2 className="mb-3 font-display text-xl font-bold">ที่อยู่จัดส่ง</h2>
        <p className="text-sm">
          {order.shipping_name} · {order.shipping_phone}
          <br />
          {order.shipping_address}
          {order.shipping_subdistrict ? ` ${order.shipping_subdistrict}` : ""}
          {order.shipping_district ? ` ${order.shipping_district}` : ""}
          {order.shipping_province ? ` ${order.shipping_province}` : ""}
          {order.shipping_postal_code ? ` ${order.shipping_postal_code}` : ""}
        </p>
      </section>

      {order.payment_status !== "confirmed" && order.status !== "cancelled" && (
        <section className={`mt-6 ${card}`}>
          <h2 className="mb-2 font-display text-xl font-bold">การชำระเงิน</h2>
          <p className="text-sm text-card-ink/70">
            โอนเข้าบัญชี {BANK_INFO.bankName} {BANK_INFO.accountNumber} ({BANK_INFO.accountName}){" "}
            หรือสแกน QR พร้อมเพย์ที่หน้า&ldquo;สั่งซื้อสำเร็จ&rdquo; แล้วแนบเลขอ้างอิงในการโอน
          </p>
          {order.payment_note && (
            <p className="mt-2 text-sm">หมายเหตุของคุณ: {order.payment_note}</p>
          )}
        </section>
      )}

      <section className={`mt-6 ${card}`}>
        <h2 className="mb-3 font-display text-xl font-bold">ประวัติสถานะ</h2>
        <ol className="flex flex-col gap-3 text-sm">
          {history.map((h) => (
            <li key={h.id}>
              <div>
                <span>{ORDER_STATUS_LABELS_TH[h.to_status] ?? h.to_status}</span>
                {h.note && <span className="text-card-ink/60">, {h.note}</span>}
                <div className="text-xs text-card-ink/60">
                  {new Date(h.created_at).toLocaleString("th-TH")}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
