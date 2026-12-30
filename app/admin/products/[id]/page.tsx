import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getProductById, listCategories } from "@/lib/repositories/product";
import { ProductForm } from "@/components/admin/ProductForm";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await connection();
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();
  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold">แก้ไข: {product.name_th}</h2>
      <ProductForm categories={listCategories()} product={product} />
      <div className="mt-10 border-t border-sand pt-6">
        <h3 className="mb-2 font-semibold text-clay">เขตอันตราย</h3>
        <DeleteProductButton productId={product.id} name={product.name_th} />
      </div>
    </div>
  );
}
