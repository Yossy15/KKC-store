import bcrypt from "bcryptjs";
import { db } from "../lib/db";

const ADMIN_EMAIL = "admin@kkc.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const categories = [
  { slug: "shirts", name_th: "เสื้อ" },
  { slug: "pants", name_th: "กางเกง" },
  { slug: "skirts", name_th: "กระโปรง" },
];

const products = [
  {
    category: "shirts",
    name_th: "เสื้อยืดคอกลม KKC Classic",
    slug: "kkc-classic-tee",
    description_th: "เสื้อยืดคอกลมผ้าคอตตอน 100% ใส่สบาย ระบายอากาศได้ดี เหมาะใส่ everyday",
    price_baht: 590,
    stock_quantity: 50,
  },
  {
    category: "shirts",
    name_th: "เสื้อเชิ้ตแขนสั้น KKC",
    slug: "kkc-linen-shirt",
    description_th: "เสื้อเชิ้ตแขนสั้นผ้าเบา สไตล์มินิมอล ใส่ได้ทั้งลำพังและคลุมทับเสื้อยืด",
    price_baht: 890,
    stock_quantity: 30,
  },
  {
    category: "pants",
    name_th: "กางเกงยีนส์ตรง KKC",
    slug: "kkc-straight-jeans",
    description_th: "กางเกงยีนส์ขายาวตรงขา ทรงสลิมแต่ไม่รัด ใส่สบายทั้งวัน",
    price_baht: 1290,
    stock_quantity: 40,
  },
  {
    category: "pants",
    name_th: "กางเกงชิโน่ทรงหลวม KKC",
    slug: "kkc-wide-chino",
    description_th: "กางเกงชิโน่ทรงสบาย ผ้าหนาแน่นนั่งทำงานหรือใส่เที่ยวได้",
    price_baht: 990,
    stock_quantity: 25,
  },
  {
    category: "skirts",
    name_th: "กระโปรงพรีทเทียร์ KKC",
    slug: "kkc-pleated-skirt",
    description_th: "กระโปรงพรีทกลาง ความยาวพอดี ใส่แล้วดูเรียบร้อย",
    price_baht: 790,
    stock_quantity: 35,
  },
  {
    category: "skirts",
    name_th: "กระโปรงทรงตัวเอ A-line KKC",
    slug: "kkc-a-line-skirt",
    description_th: "กระโปรงเอไลน์ ผ้าบางเบา ระบายอากาศ เหมาะกับอากาศไทย",
    price_baht: 690,
    stock_quantity: 45,
  },
];

const now = new Date().toISOString();
const insertCategory = db.prepare(
  "INSERT OR IGNORE INTO categories (slug, name_th) VALUES (?, ?)",
);
const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products
    (category_id, name_th, slug, description_th, price_baht, stock_quantity, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
  for (const c of categories) insertCategory.run(c.slug, c.name_th);
  const catId = new Map(
    (db.prepare("SELECT id, slug FROM categories").all() as { id: number; slug: string }[]).map(
      (r) => [r.slug, r.id],
    ),
  );
  for (const p of products) {
    insertProduct.run(
      catId.get(p.category)!,
      p.name_th,
      p.slug,
      p.description_th,
      p.price_baht,
      p.stock_quantity,
      now,
      now,
    );
  }
});

seed();

const adminExists = db.prepare("SELECT id FROM users WHERE email = ?").get(ADMIN_EMAIL);
if (!adminExists && ADMIN_PASSWORD) {
  const now = new Date().toISOString();
  db.prepare(
    "INSERT INTO users (email, password_hash, name, role, created_at, updated_at) VALUES (?, ?, ?, 'admin', ?, ?)",
  ).run(ADMIN_EMAIL, bcrypt.hashSync(ADMIN_PASSWORD, 10), "KKC Admin", now, now);
  console.log(`Created admin user: ${ADMIN_EMAIL}`);
} else if (!adminExists) {
  console.log("ADMIN_PASSWORD not set — skipped admin user creation.");
}

console.log(`Seeded ${categories.length} categories, ${products.length} products.`);
