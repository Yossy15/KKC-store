import { connection } from "next/server";
import { listCategories } from "@/lib/repositories/product";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  await connection();
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-bold">เพิ่มสินค้า</h2>
      <ProductForm categories={listCategories()} />
    </div>
  );
}
