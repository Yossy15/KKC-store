import Link from "next/link";
import type { Product } from "@/lib/repositories/product";
import { formatBaht } from "@/lib/money";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-sand bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
    >
      <div className="flex aspect-[3/4] items-center justify-center bg-sand/60 text-4xl text-mute">
        {product.image_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_path}
            alt={product.name_th}
            className="h-full w-full object-cover"
          />
        ) : (
          product.category_name_th
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs text-mute">{product.category_name_th}</span>
        <h3 className="font-medium leading-snug">{product.name_th}</h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold">{formatBaht(product.price_baht)}</span>
          {product.stock_quantity === 0 && (
            <span className="text-xs text-clay">สินค้าหมด</span>
          )}
        </div>
      </div>
    </Link>
  );
}
