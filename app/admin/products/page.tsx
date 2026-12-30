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
        <h2 className="text-xl font-semibold">สินค้า ({products.length})</h2>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-ink px-4 py-2 text-sm text-cream"
        >
          เพิ่มสินค้า
        </Link>
      </div>
      <div className="overflow-x-auto rounded-xl border border-sand bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-sand text-left text-mute">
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
              <tr key={p.id} className="border-b border-sand last:border-0">
                <td className="px-4 py-3">{p.name_th}</td>
                <td className="px-4 py-3">{p.category_name_th}</td>
                <td className="px-4 py-3">{formatBaht(p.price_baht)}</td>
                <td className="px-4 py-3">{p.stock_quantity}</td>
                <td className="px-4 py-3">{p.is_active ? "เปิดขาย" : "ปิดขาย"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`} className="text-clay underline">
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
