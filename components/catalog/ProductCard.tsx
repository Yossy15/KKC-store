import Link from "next/link";
import type { Product } from "@/lib/repositories/product";
import { formatBaht } from "@/lib/money";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-card bg-card text-card-ink transition-shadow duration-150 hover:shadow-card"
    >
      <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-paper-2">
        {product.image_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_path}
            alt={product.name_th}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="px-4 text-center font-display text-xl font-bold text-ink/40">
            {product.category_name_th}
          </span>
        )}
        {product.stock_quantity === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-card px-3 py-1 text-xs font-semibold text-card-ink">
            สินค้าหมด
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <span className="text-sm text-card-ink/60">{product.category_name_th}</span>
        <h3 className="font-semibold leading-snug">{product.name_th}</h3>
        <span className="num mt-2 font-display text-lg font-bold">
          {formatBaht(product.price_baht)}
        </span>
      </div>
    </Link>
  );
}
