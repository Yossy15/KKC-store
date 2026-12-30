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
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
      <div className="flex aspect-[3/4] items-center justify-center rounded-xl bg-sand/60 text-6xl text-mute">
        {product.image_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_path} alt={product.name_th} className="h-full w-full rounded-xl object-cover" />
        ) : (
          product.category_name_th
        )}
      </div>
      <div className="flex flex-col gap-4">
        <span className="text-sm text-mute">{product.category_name_th}</span>
        <h1 className="text-3xl font-bold">{product.name_th}</h1>
        <p className="text-2xl font-semibold">{formatBaht(product.price_baht)}</p>
        <p className="text-mute">
          {product.stock_quantity > 0 ? `มีสินค้า ${product.stock_quantity} ชิ้น` : "สินค้าหมด"}
        </p>
        <p className="leading-relaxed">{product.description_th}</p>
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
