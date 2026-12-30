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
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">สั่งซื้อสำเร็จ</h1>
      <p className="mt-2 text-mute">
        เลขที่คำสั่งซื้อ <span className="font-semibold text-ink">{order.order_number}</span>
      </p>

      <section className="mt-8 rounded-xl border border-sand bg-white p-5">
        <h2 className="mb-3 font-semibold">สินค้า</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between">
              <span>
                {i.product_name} × {i.quantity}
              </span>
              <span>{formatBaht(i.line_total_baht)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-sand pt-3 font-bold">
          <span>ยอดรวม</span>
          <span>{formatBaht(order.total_baht)}</span>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-sand bg-white p-5">
        <h2 className="mb-3 font-semibold">ชำระเงินด้วยการโอน / พร้อมเพย์</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="QR พร้อมเพย์" className="h-40 w-40 rounded-lg border border-sand" />
          )}
          <div className="text-sm">
            <p>
              {BANK_INFO.bankName} {BANK_INFO.accountNumber} ({BANK_INFO.accountName})
            </p>
            <p className="mt-1 text-mute">หรือสแกน QR พร้อมเพย์</p>
            <p className="mt-3 rounded-lg bg-sand/50 p-3">
              กรุณาโอนยอด <span className="font-bold">{formatBaht(order.total_baht)}</span>{" "}
              และใส่เลขที่คำสั่งซื้อ <span className="font-bold">{order.order_number}</span>{" "}
              ในหมายเหตุการโอน
            </p>
            <p className="mt-2 text-mute">
              แอดมินจะตรวจสอบการชำระเงินและอัปเดตสถานะให้ทราบ
            </p>
          </div>
        </div>
      </section>

      <div className="mt-8 flex gap-4">
        <Link
          href={`/account/orders/${order.order_number}`}
          className="rounded-lg bg-ink px-5 py-2.5 text-cream"
        >
          ดูคำสั่งซื้อ
        </Link>
        <Link href="/" className="rounded-lg border border-sand px-5 py-2.5">
          เลือกซื้อต่อ
        </Link>
      </div>
    </div>
  );
}
