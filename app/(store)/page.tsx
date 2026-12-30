import Link from "next/link";
import { connection } from "next/server";
import { listCategories, listProducts } from "@/lib/repositories/product";
import { ProductCard } from "@/components/catalog/ProductCard";
import { CategoryNav } from "@/components/catalog/CategoryNav";

export default async function CatalogPage({
  searchParams,
}: PageProps<"/">) {
  await connection();
  const { category } = await searchParams;
  const categorySlug = typeof category === "string" ? category : undefined;
  const [products, categories] = [listProducts(categorySlug), listCategories()];
  const active = categories.find((c) => c.slug === categorySlug);
  const counts = new Map<string, number>();
  for (const c of categories) counts.set(c.slug, 0);
  for (const p of listProducts()) counts.set(p.category_slug, (counts.get(p.category_slug) ?? 0) + 1);

  return (
    <>
      {!categorySlug && (
        <section className="border-b border-ink/10">
          <div className="container grid grid-cols-12 items-center gap-10 py-14 lg:min-h-[calc(100vh-12rem)] lg:py-20">
            <div className="col-span-12 lg:col-span-5">
              <h1 className="text-display">
                เสื้อผ้าที่ใส่แล้วสบายใจ
              </h1>
              <p className="lead mt-6 text-muted">
                เสื้อ กางเกง และกระโปรงสำหรับทุกวัน สั่งง่าย จ่ายผ่าน PromptPay
                แล้วรอรับสินค้าได้เลย
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#products"
                  className="rounded-full bg-accent px-6 py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2 active:bg-accent-2"
                >
                  ดูสินค้าทั้งหมด
                </a>
                <Link
                  href="/cart"
                  className="rounded-full border border-ink/25 px-6 py-3 font-semibold text-ink transition-colors duration-150 hover:bg-paper-2 active:bg-paper-2"
                >
                  ไปที่ตะกร้า
                </Link>
              </div>
            </div>
            <div className="col-span-12 lg:col-span-7">
              <div
                data-slot="hero"
                data-alt="รูปเสื้อผ้าจริงของร้าน KKC"
                className="aspect-[4/3] w-full rounded-card sm:aspect-[3/2] lg:h-[62vh] lg:aspect-auto"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Screen_printing_demonstration_at_TEDxUTM.jpg/1920px-Screen_printing_demonstration_at_TEDxUTM.jpg"
                  srcSet="https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Screen_printing_demonstration_at_TEDxUTM.jpg/960px-Screen_printing_demonstration_at_TEDxUTM.jpg 960w, https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Screen_printing_demonstration_at_TEDxUTM.jpg/1280px-Screen_printing_demonstration_at_TEDxUTM.jpg 1280w, https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Screen_printing_demonstration_at_TEDxUTM.jpg/1920px-Screen_printing_demonstration_at_TEDxUTM.jpg 1920w"
                  sizes="58vw"
                  width="6240"
                  height="4160"
                  alt="มือกำลังพิมพ์ลายลงบนผ้า"
                  fetchPriority="high"
                  style={{ objectPosition: "45% 45%" }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="container py-14 lg:py-20">
        <h2 className="text-section">เลือกตามหมวด</h2>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/?category=${c.slug}`}
              className="group rounded-card bg-card p-8 text-card-ink transition-transform duration-150 hover:-translate-y-1"
            >
              <span className="font-display text-3xl font-extrabold">
                {c.name_th}
              </span>
              <span className="num mt-3 block text-sm text-card-ink/60">
                {counts.get(c.slug) ?? 0} ชิ้นในหมวดนี้
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="products" className="container scroll-mt-24 pb-20 lg:pb-28">
        <h2 className="text-section">
          {active ? `${active.name_th}ทั้งหมด` : "สินค้าทั้งหมด"}
        </h2>
        <div className="mt-8">
          <CategoryNav categories={categories} activeSlug={categorySlug} />
        </div>
        {products.length === 0 ? (
          <p className="py-16 text-center text-muted">
            ยังไม่มีสินค้าในหมวดนี้
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-card text-card-ink">
        <div className="container py-14 lg:py-20">
          <h2 className="text-section">สั่งซื้อและชำระเงินง่ายๆ</h2>
          <dl className="mt-10 divide-y divide-card-ink/10">
            {[
              [
                "ชำระเงิน",
                "สแกน QR PromptPay หรือโอนเข้าบัญชีธนาคาร แล้วแอดมินยืนยันการชำระให้อัตโนมัติ",
              ],
              [
                "ติดตามสถานะ",
                "เข้าสู่ระบบแล้วดูสถานะคำสั่งซื้อได้ทุกขั้นตอน ตั้งแต่รอชำระเงินจนถึงจัดส่ง",
              ],
              [
                "ตะกร้าของคุณ",
                "เลือกสินค้าใส่ตะกร้าได้ทั้งแบบสมาชิกและไม่เป็นสมาชิก ระบบจะรวมตะกร้าให้ตอนเข้าสู่ระบบ",
              ],
            ].map(([dt, dd]) => (
              <div
                key={dt}
                className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-8"
              >
                <dt className="font-display text-xl font-bold sm:col-span-4">
                  {dt}
                </dt>
                <dd className="text-card-ink/70 sm:col-span-8">{dd}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
