import Link from "next/link";
import { getAllBrands } from "@/lib/mock-data";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brands",
  description: "Browse all product brands tracked across DealScout AI.",
  alternates: { canonical: "/brands" },
};

export default function BrandsPage() {
  const brands = getAllBrands();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <h1 className="font-display text-3xl mb-2">All brands</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Compare prices and specifications across {brands.length} tracked brands.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {brands.map((b) => (
          <Link
            key={b.slug}
            href={`/brand/${b.slug}`}
            className="rounded-lg border border-[var(--color-border)] bg-white p-4 hover:border-[var(--color-teal)] transition-colors"
          >
            <p className="font-display text-lg text-[var(--color-ink)]">{b.name}</p>
            <p className="text-xs text-[var(--color-slate-soft)] mt-1">
              {b.productCount} product{b.productCount !== 1 ? "s" : ""} · {b.categories.join(", ")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
