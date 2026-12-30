import { connection } from "next/server";
import Link from "next/link";
import { adminStats } from "@/lib/repositories/order";
import { formatBaht } from "@/lib/money";

export default async function AdminDashboard() {
  await connection();
  const s = adminStats();
  const cards = [
    { label: "คำสั่งซื้อทั้งหมด", value: s.totalOrders, href: "/admin/orders" },
    { label: "รอตรวจสอบการชำระเงิน", value: s.pendingPayment, href: "/admin/orders?payment=awaiting_review" },
    { label: "ยอดขายที่ยืนยันแล้ว", value: formatBaht(s.revenue), href: "/admin/orders?payment=confirmed" },
    { label: "สินค้าทั้งหมด", value: s.totalProducts, href: "/admin/products" },
    { label: "สต็อกใกล้หมด (≤5)", value: s.lowStock, href: "/admin/products" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className="rounded-xl border border-sand bg-white p-5 hover:border-mute"
        >
          <p className="text-sm text-mute">{c.label}</p>
          <p className="mt-2 text-2xl font-bold">{c.value}</p>
        </Link>
      ))}
    </div>
  );
}
