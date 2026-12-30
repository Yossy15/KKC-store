import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getProductBySlug } from "@/lib/repositories/product";
import { getCurrentUser } from "@/lib/auth/session";
import { formatBaht } from "@/lib/money";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  await connection();
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const user = await getCurrentUser();

  return (
    <div className="container grid gap-10 py-14 md:grid-cols-2 lg:py-20">
      <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-card bg-paper-2">
        {product.image_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_path} alt={product.name_th} className="h-full w-full object-cover" />
        ) : (
          <span className="px-6 text-center font-display text-2xl font-bold text-ink/40">
            {product.category_name_th}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <span className="text-sm text-muted">{product.category_name_th}</span>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          {product.name_th}
        </h1>
        <p className="num font-display text-3xl font-bold">{formatBaht(product.price_baht)}</p>
        <p className="text-muted">
          {product.stock_quantity > 0 ? `มีสินค้า ${product.stock_quantity} ชิ้น` : "สินค้าหมด"}
        </p>
        <p className="leading-relaxed text-ink-2">{product.description_th}</p>
        <div className="pt-4">
          <AddToCartButton
            productId={product.id}
            stock={product.stock_quantity}
            isLoggedIn={!!user}
          />
        </div>
      </div>
    </div>
  );
}
