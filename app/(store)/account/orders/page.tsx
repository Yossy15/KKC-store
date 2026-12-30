import { requirePageUser } from "@/lib/auth/guards";
import Link from "next/link";

export default async function OrdersPage() {
  const user = await requirePageUser("/account/orders");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">คำสั่งซื้อของฉัน</h1>
      <p className="mt-4 text-mute">
        สวัสดี {user.name} — หน้ารายการคำสั่งซื้อจะพร้อมใช้งานเร็วๆ นี้
      </p>
      <Link href="/" className="mt-6 inline-block text-clay underline">
        กลับไปเลือกซื้อสินค้า
      </Link>
    </div>
  );
}
