import { db } from "../db";

export type Category = { id: number; slug: string; name_th: string };
export type Product = {
  id: number;
  category_id: number;
  category_slug: string;
  category_name_th: string;
  name_th: string;
  slug: string;
  description_th: string;
  price_baht: number;
  stock_quantity: number;
  image_path: string | null;
  is_active: number;
};

const PRODUCT_SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name_th AS category_name_th
  FROM products p JOIN categories c ON c.id = p.category_id
`;

export function listCategories(): Category[] {
  return db.prepare("SELECT * FROM categories ORDER BY id").all() as Category[];
}

export function listProducts(categorySlug?: string): Product[] {
  if (categorySlug) {
    return db
      .prepare(`${PRODUCT_SELECT} WHERE p.is_active = 1 AND c.slug = ? ORDER BY p.created_at DESC`)
      .all(categorySlug) as Product[];
  }
  return db
    .prepare(`${PRODUCT_SELECT} WHERE p.is_active = 1 ORDER BY p.created_at DESC`)
    .all() as Product[];
}

export function getProductBySlug(slug: string): Product | undefined {
  return db
    .prepare(`${PRODUCT_SELECT} WHERE p.slug = ? AND p.is_active = 1`)
    .get(slug) as Product | undefined;
}
