"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { checkoutSchema } from "@/lib/validation/checkout";
import { createOrderFromCart, OutOfStockError } from "@/lib/repositories/order";

export type CheckoutFormState = { error?: string };

export async function placeOrderAction(
  _prev: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/checkout");
  }
  if (user.role !== "customer") {
    redirect("/");
  }

  const parsed = checkoutSchema.safeParse({
    shippingName: formData.get("shippingName"),
    shippingPhone: formData.get("shippingPhone"),
    shippingAddress: formData.get("shippingAddress"),
    shippingSubdistrict: formData.get("shippingSubdistrict") ?? "",
    shippingDistrict: formData.get("shippingDistrict") ?? "",
    shippingProvince: formData.get("shippingProvince") ?? "",
    shippingPostalCode: formData.get("shippingPostalCode") ?? "",
    paymentNote: formData.get("paymentNote") ?? "",
    idempotencyKey: formData.get("idempotencyKey"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  }

  let orderNumber: string;
  try {
    orderNumber = createOrderFromCart(user.id, parsed.data).orderNumber;
  } catch (err) {
    if (err instanceof OutOfStockError) {
      return { error: `${err.message} — กรุณาปรับจำนวนในตะกร้า` };
    }
    if (err instanceof Error && err.message === "CART_EMPTY") {
      redirect("/cart");
    }
    return { error: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" };
  }
  redirect(`/checkout/success/${orderNumber}`);
}
