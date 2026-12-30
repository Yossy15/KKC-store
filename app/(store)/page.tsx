import { connection } from "next/server";
import { listCategories, listProducts } from "@/lib/repositories/product";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CategoryNav } from "@/components/catalog/CategoryNav";

export default async function CatalogPage({
  searchParams,
}: PageProps<"/">) {
  await connection();
  const { category } = await searchParams;
  const categorySlug = typeof category === "string" ? category : undefined;
  const [products, categories] = [listProducts(categorySlug), listCategories()];
  const active = categories.find((c) => c.slug === categorySlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">
        {active ? `เสื้อผ้าประเภท${active.name_th}` : "สินค้าทั้งหมด"}
      </h1>
      <CategoryNav categories={categories} activeSlug={categorySlug} />
      {products.length === 0 ? (
        <p className="py-16 text-center text-mute">ยังไม่มีสินค้าในหมวดนี้</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
