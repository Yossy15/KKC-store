import { connection } from "next/server";
import Link from "next/link";
import { listAllProductsAdmin } from "@/lib/repositories/product";
import { formatBaht } from "@/lib/money";

export default async function AdminProductsPage() {
  await connection();
  const products = listAllProductsAdmin();
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">สินค้า ({products.length})</h2>
        <Link
          href="/admin/products/new"
          className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
        >
          เพิ่มสินค้า
        </Link>
      </div>
      <div className="overflow-x-auto rounded-card bg-card text-card-ink">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-card-ink/10 text-left text-card-ink/60">
              <th className="px-4 py-3">ชื่อ</th>
              <th className="px-4 py-3">หมวด</th>
              <th className="px-4 py-3">ราคา</th>
              <th className="px-4 py-3">สต็อก</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-card-ink/10 last:border-0">
                <td className="px-4 py-3 font-medium">{p.name_th}</td>
                <td className="px-4 py-3">{p.category_name_th}</td>
                <td className="num px-4 py-3">{formatBaht(p.price_baht)}</td>
                <td className="px-4 py-3">{p.stock_quantity}</td>
                <td className="px-4 py-3">{p.is_active ? "เปิดขาย" : "ปิดขาย"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`} className="font-semibold text-card-ink underline">
                    แก้ไข
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
