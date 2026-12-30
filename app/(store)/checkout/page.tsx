import { connection } from "next/server";
import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/auth/guards";
import { listCart } from "@/lib/repositories/cart";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import type { CartLineView } from "@/components/cart/CartView";

export default async function CheckoutPage() {
  await connection();
  const user = await requirePageUser("/checkout");
  if (user.role !== "customer") redirect("/");
  const lines = listCart(user.id);
  if (lines.length === 0) redirect("/cart");

  const view: CartLineView[] = lines.map((l) => ({
    productId: l.product_id,
    name: l.product.name_th,
    slug: l.product.slug,
    price: l.product.price_baht,
    imagePath: l.product.image_path,
    categoryName: l.product.category_name_th,
    stock: l.product.stock_quantity,
    quantity: l.quantity,
  }));
  const total = lines.reduce((s, l) => s + l.product.price_baht * l.quantity, 0);

  return (
    <div className="container max-w-2xl py-14">
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight">
        ชำระเงินและจัดส่ง
      </h1>
      <CheckoutForm lines={view} total={total} />
    </div>
  );
}
