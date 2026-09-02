import Link from "next/link";
import { getAllProducts, getProductBySlug } from "@/lib/mock-data";
import ComparisonTable from "@/components/ComparisonTable";
import { getSelectedCountry } from "@/lib/selectedCountry";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare products",
};

// Quick-pick entry point: /compare?ids=slug-a,slug-b (up to 4). For an
// indexable, SEO-friendly URL for a specific pair, see
// /compare/[slugs] (e.g. /compare/aurawave-pro-earbuds-vs-nimbus-air-13-laptop).
export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const resolvedParams = await searchParams;
  const country = await getSelectedCountry();
  const ids = (resolvedParams.ids || "").split(",").filter(Boolean).slice(0, 4);
  const products = ids.map(getProductBySlug).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const all = getAllProducts();

  if (products.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="font-display text-3xl mb-4">Compare products</h1>
        <p className="text-sm text-[var(--color-slate)] mb-8">
          Pick up to 4 products to compare specs and prices side by side.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {all.map((p) => (
            <Link
              key={p.id}
              href={`/compare?ids=${p.slug}`}
              className="border border-[var(--color-border)] rounded-lg p-3 text-sm hover:border-[var(--color-teal)]"
            >
              {p.title}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return <ComparisonTable products={products} country={country} />;
}
