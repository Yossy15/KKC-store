import Link from "next/link";
import type { Category } from "@/lib/repositories/product";

export function CategoryNav({
  categories,
  activeSlug,
}: {
  categories: Category[];
  activeSlug?: string;
}) {
  const base =
    "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150";
  const state = (active: boolean) =>
    active
      ? "bg-accent text-accent-ink"
      : "bg-paper-3 text-ink hover:bg-paper-2";
  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/" className={`${base} ${state(!activeSlug)}`}>
        ทั้งหมด
      </Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/?category=${c.slug}`}
          className={`${base} ${state(activeSlug === c.slug)}`}
        >
          {c.name_th}
        </Link>
      ))}
    </div>
  );
}
