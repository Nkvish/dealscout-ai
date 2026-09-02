import { getAllProducts, lowestOfferFor } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";
import { appendSearchQuery } from "@/lib/tracking/store";
import { getSelectedCountry } from "@/lib/selectedCountry";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search results",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const country = await getSelectedCountry();
  const q = (resolvedParams.q || "").trim().toLowerCase();
  const all = getAllProducts();

  const results = q
    ? all.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
    : [];

  if (q) {
    appendSearchQuery({ query: q, resultCount: results.length, searchedAt: new Date().toISOString() });
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <form action="/search" className="max-w-lg mb-8 flex">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search products, brands, categories…"
          className="flex-1 rounded-l-md border border-[var(--color-border)] px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
        />
        <button
          type="submit"
          className="bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-5 rounded-r-md font-medium"
        >
          Search
        </button>
      </form>

      {q ? (
        <>
          <p className="text-sm text-[var(--color-slate-soft)] mb-4">
            {results.length} result{results.length !== 1 ? "s" : ""} for “{q}”
          </p>
          {results.length === 0 ? (
            <div className="text-sm text-[var(--color-slate)]">
              No matches yet — try a broader term, or browse{" "}
              <a href="/trending" className="text-[var(--color-teal)] hover:underline">
                trending products
              </a>
              .
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {results
                .sort((a, b) => lowestOfferFor(a, country).price - lowestOfferFor(b, country).price)
                .map((p) => (
                  <ProductCard key={p.id} product={p} country={country} />
                ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-[var(--color-slate-soft)]">
          Enter a search term above to compare products.
        </p>
      )}
    </div>
  );
}
