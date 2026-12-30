import Link from "next/link";
import type { Category } from "@/lib/repositories/product";

export function CategoryNav({
  categories,
  activeSlug,
}: {
  categories: Category[];
  activeSlug?: string;
}) {
  const base = "rounded-full px-4 py-1.5 text-sm transition-colors";
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Link
        href="/"
        className={`${base} ${
          !activeSlug ? "bg-ink text-cream" : "bg-sand/60 text-ink hover:bg-sand"
        }`}
      >
        ทั้งหมด
      </Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/?category=${c.slug}`}
          className={`${base} ${
            activeSlug === c.slug ? "bg-ink text-cream" : "bg-sand/60 text-ink hover:bg-sand"
          }`}
        >
          {c.name_th}
        </Link>
      ))}
    </div>
  );
}
