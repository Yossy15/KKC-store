import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { requirePageUser } from "@/lib/auth/guards";
import { getOrderWithItems } from "@/lib/repositories/order";
import { BANK_INFO, PROMPTPAY_ID, promptPayPayload } from "@/lib/payment";
import { formatBaht } from "@/lib/money";

export default async function OrderSuccessPage({
  params,
}: PageProps<"/checkout/success/[orderNumber]">) {
  await connection();
  const user = await requirePageUser("/account/orders");
  const { orderNumber } = await params;
  const data = getOrderWithItems(orderNumber, user.id);
  if (!data) notFound();
  const { order, items } = data;

  const qr = PROMPTPAY_ID ? await QRCode.toDataURL(promptPayPayload(), { margin: 1, width: 200 }) : null;

  return (
    <div className="container max-w-2xl py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">
        สั่งซื้อสำเร็จ
      </h1>
      <p className="mt-2 text-muted">
        เลขที่คำสั่งซื้อ{" "}
        <span className="num font-display font-bold text-ink">{order.order_number}</span>
      </p>

      <section className="mt-8 rounded-card bg-card p-6 text-card-ink">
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
        <div className="num mt-3 flex justify-between border-t border-card-ink/10 pt-3 font-display text-lg font-bold">
          <span>ยอดรวม</span>
          <span>{formatBaht(order.total_baht)}</span>
        </div>
      </section>

      <section className="mt-6 rounded-card bg-card p-6 text-card-ink">
        <h2 className="mb-3 font-display text-xl font-bold">
          ชำระเงินด้วยการโอน / พร้อมเพย์
        </h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qr}
              alt="QR พร้อมเพย์"
              className="h-40 w-40 rounded-card border border-card-ink/10 bg-white"
            />
          )}
          <div className="text-sm">
            <p>
              {BANK_INFO.bankName} {BANK_INFO.accountNumber} ({BANK_INFO.accountName})
            </p>
            <p className="mt-1 text-card-ink/60">หรือสแกน QR พร้อมเพย์</p>
            <p className="num mt-3 rounded-control bg-paper-2 p-3 text-ink">
              กรุณาโอนยอด <span className="font-bold">{formatBaht(order.total_baht)}</span>{" "}
              และใส่เลขที่คำสั่งซื้อ{" "}
              <span className="font-bold">{order.order_number}</span>{" "}
              ในหมายเหตุการโอน
            </p>
            <p className="mt-2 text-card-ink/60">
              แอดมินจะตรวจสอบการชำระเงินและอัปเดตสถานะให้ทราบ
            </p>
          </div>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={`/account/orders/${order.order_number}`}
          className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
        >
          ดูคำสั่งซื้อ
        </Link>
        <Link
          href="/"
          className="rounded-full border border-ink/25 px-6 py-3 font-semibold text-ink transition-colors duration-150 hover:bg-paper-2"
        >
          เลือกซื้อต่อ
        </Link>
      </div>
    </div>
  );
}
