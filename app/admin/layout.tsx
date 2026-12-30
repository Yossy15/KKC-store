import Link from "next/link";
import { requirePageAdmin } from "@/lib/auth/guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requirePageAdmin();
  return (
    <div className="container py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          จัดการร้านค้า KKC
        </h1>
        <nav className="flex gap-1 text-sm">
          <Link href="/admin" className="rounded-full px-3 py-2 text-muted hover:bg-paper-2 hover:text-ink">แดชบอร์ด</Link>
          <Link href="/admin/products" className="rounded-full px-3 py-2 text-muted hover:bg-paper-2 hover:text-ink">สินค้า</Link>
          <Link href="/admin/orders" className="rounded-full px-3 py-2 text-muted hover:bg-paper-2 hover:text-ink">คำสั่งซื้อ</Link>
          <Link href="/" className="rounded-full px-3 py-2 text-muted hover:bg-paper-2 hover:text-ink">ดูหน้าร้าน</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
