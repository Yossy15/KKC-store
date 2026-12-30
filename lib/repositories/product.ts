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

export function getProductById(id: number): Product | undefined {
  return db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id) as Product | undefined;
}

export function listAllProductsAdmin(): Product[] {
  return db
    .prepare(`${PRODUCT_SELECT} ORDER BY p.created_at DESC`)
    .all() as Product[];
}

export function createProduct(input: {
  category_id: number;
  name_th: string;
  slug: string;
  description_th: string;
  price_baht: number;
  stock_quantity: number;
  image_path: string | null;
}): number {
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO products (category_id, name_th, slug, description_th, price_baht, stock_quantity, image_path, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    )
    .run(
      input.category_id,
      input.name_th,
      input.slug,
      input.description_th,
      input.price_baht,
      input.stock_quantity,
      input.image_path,
      now,
      now,
    );
  return Number(result.lastInsertRowid);
}

export function updateProduct(
  id: number,
  input: {
    category_id: number;
    name_th: string;
    description_th: string;
    price_baht: number;
    stock_quantity: number;
    image_path: string | null;
    is_active: number;
  },
): void {
  db.prepare(
    `UPDATE products SET category_id = ?, name_th = ?, description_th = ?, price_baht = ?,
       stock_quantity = ?, image_path = ?, is_active = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    input.category_id,
    input.name_th,
    input.description_th,
    input.price_baht,
    input.stock_quantity,
    input.image_path,
    input.is_active,
    new Date().toISOString(),
    id,
  );
}

export function slugExists(slug: string): boolean {
  return !!db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
}

export function deleteProduct(id: number): void {
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
}
