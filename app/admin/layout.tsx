import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth/guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requirePageAdmin();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">จัดการร้านค้า KKC</h1>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin" className="text-mute hover:text-ink">แดชบอร์ด</Link>
          <Link href="/admin/products" className="text-mute hover:text-ink">สินค้า</Link>
          <Link href="/admin/orders" className="text-mute hover:text-ink">คำสั่งซื้อ</Link>
          <Link href="/" className="text-mute hover:text-ink">ดูหน้าร้าน</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
