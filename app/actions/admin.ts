"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import type { User } from "@/lib/repositories/user";
import {
  createProduct,
  deleteProduct,
  getProductById,
  slugExists,
  updateProduct,
} from "@/lib/repositories/product";
import { reviewPayment, transitionOrderStatus } from "@/lib/repositories/order";
import { saveProductImage } from "@/lib/upload";

export type AdminFormState = { error?: string };

async function requireAdminAction(): Promise<User | null> {
  const user = await getCurrentUser();
  return user?.role === "admin" ? user : null;
}

const productSchema = z.object({
  name_th: z.string({ error: "กรุณากรอกชื่อสินค้า" }).trim().min(1, "กรุณากรอกชื่อสินค้า").max(200),
  category_id: z.coerce.number().int().positive("กรุณาเลือกหมวดหมู่"),
  price_baht: z.coerce.number().int("ราคาต้องเป็นจำนวนเต็ม").min(0, "ราคาต้องไม่ติดลบ").max(10_000_000),
  stock_quantity: z.coerce.number().int("สต็อกต้องเป็นจำนวนเต็ม").min(0, "สต็อกต้องไม่ติดลบ").max(1_000_000),
  description_th: z.string().trim().max(2000).optional().or(z.literal("")),
  is_active: z.coerce.number().int().optional(),
});

function productFields(formData: FormData) {
  return productSchema.safeParse({
    name_th: formData.get("name_th"),
    category_id: formData.get("category_id"),
    price_baht: formData.get("price_baht"),
    stock_quantity: formData.get("stock_quantity"),
    description_th: formData.get("description_th") ?? "",
    is_active: formData.get("is_active") ?? undefined,
  });
}

function uniqueSlug(name: string): string {
  const base = `product-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return slugExists(base) ? uniqueSlug(name) : base;
}

export async function createProductAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "ไม่มีสิทธิ์เข้าถึง" };
  const parsed = productFields(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };
  try {
    const imagePath = await saveProductImage(formData.get("image") as File | null);
    createProduct({
      category_id: parsed.data.category_id,
      name_th: parsed.data.name_th,
      slug: uniqueSlug(parsed.data.name_th),
      description_th: parsed.data.description_th || "",
      price_baht: parsed.data.price_baht,
      stock_quantity: parsed.data.stock_quantity,
      image_path: imagePath,
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "บันทึกไม่สำเร็จ" };
  }
  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProductAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "ไม่มีสิทธิ์เข้าถึง" };
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "ข้อมูลไม่ถูกต้อง" };
  const parsed = productFields(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" };

  let newImage: string | null;
  try {
    newImage = await saveProductImage(formData.get("image") as File | null);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ" };
  }
  const current = getProductById(id);
  if (!current) return { error: "ไม่พบสินค้า" };
  updateProduct(id, {
    category_id: parsed.data.category_id,
    name_th: parsed.data.name_th,
    description_th: parsed.data.description_th || "",
    price_baht: parsed.data.price_baht,
    stock_quantity: parsed.data.stock_quantity,
    image_path: newImage ?? current.image_path,
    is_active: parsed.data.is_active === 1 ? 1 : 0,
  });
  revalidatePath("/admin/products");
  revalidatePath("/");
  revalidatePath(`/admin/products/${id}`);
  redirect("/admin/products");
}

export async function deleteProductAction(productId: number): Promise<void> {
  const admin = await requireAdminAction();
  if (!admin) redirect("/");
  const id = z.number().int().positive().parse(productId);
  deleteProduct(id);
  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function reviewPaymentAction(
  orderId: number,
  decision: "confirmed" | "rejected",
  formData: FormData,
): Promise<void> {
  const admin = await requireAdminAction();
  if (!admin) redirect("/");
  const id = z.number().int().positive().parse(orderId);
  const noteRaw = formData.get("note");
  const note =
    typeof noteRaw === "string" && noteRaw.trim()
      ? noteRaw.trim().slice(0, 500)
      : decision === "rejected"
        ? "ไม่ได้ระบุเหตุผล"
        : undefined;
  reviewPayment(id, admin.id, decision, note);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}

export async function updateOrderStatusAction(
  orderId: number,
  toStatus: string,
  formData: FormData,
): Promise<void> {
  const admin = await requireAdminAction();
  if (!admin) redirect("/");
  const id = z.number().int().positive().parse(orderId);
  const noteRaw = formData.get("note");
  const note = typeof noteRaw === "string" ? noteRaw.slice(0, 500) : undefined;
  transitionOrderStatus(id, admin.id, toStatus, note);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
}
