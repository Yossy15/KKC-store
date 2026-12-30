import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { listCart } from "@/lib/repositories/cart";
import { CartView, type CartLineView } from "@/components/cart/CartView";

export default async function CartPage() {
  await connection();
  const user = await getCurrentUser();
  const cartLines = user ? listCart(user.id) : [];
  const initialLines: CartLineView[] = cartLines.map((l) => ({
    productId: l.product_id,
    name: l.product.name_th,
    slug: l.product.slug,
    price: l.product.price_baht,
    imagePath: l.product.image_path,
    categoryName: l.product.category_name_th,
    stock: l.product.stock_quantity,
    quantity: l.quantity,
  }));
  const serverTotal = cartLines.reduce(
    (sum, l) => sum + l.product.price_baht * l.quantity,
    0,
  );

  return (
    <div className="container max-w-3xl py-14">
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight">
        ตะกร้าสินค้า
      </h1>
      <CartView
        mode={user ? "server" : "guest"}
        initialLines={initialLines}
        serverTotal={serverTotal}
      />
    </div>
  );
}
