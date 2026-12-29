import Link from "next/link";
import { getAllBrands, lowestOfferFor, offersForCountry, slugifyBrand } from "@/lib/mock-data";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { ALL_CATEGORIES } from "@/lib/categories";
import { affiliateAdapters } from "@/lib/affiliates";
import ProductCard from "@/components/ProductCard";
import SearchAutocomplete from "@/components/SearchAutocomplete";
import { appendSearchQuery } from "@/lib/tracking/store";
import { getSelectedCountry } from "@/lib/selectedCountry";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search products",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    brand?: string;
    store?: string;
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
    inStock?: string;
    sort?: string;
  }>;
}) {
  const sp = await searchParams;
  const country = await getSelectedCountry();

  const q = (sp.q || "").trim().toLowerCase();
  const category = sp.category || "";
  const brand = sp.brand || "";
  const store = sp.store || "";
  const minPrice = sp.minPrice ? Number(sp.minPrice) : null;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : null;
  const minRating = sp.minRating ? Number(sp.minRating) : null;
  const inStockOnly = sp.inStock === "1";
  const sort = sp.sort || "price-low";

  const hasFilter = Boolean(
    q || category || brand || store || minPrice !== null || maxPrice !== null || minRating !== null || inStockOnly || sp.sort
  );

  let results = await getManagedProducts();

  if (q) {
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.modelNumber?.toLowerCase().includes(q) ?? false) ||
        p.offers.some((o) => o.merchant.toLowerCase().includes(q))
    );
  }
  if (category) {
    results = results.filter((p) => p.categorySlug === category);
  }
  if (brand) {
    results = results.filter((p) => slugifyBrand(p.brand) === brand);
  }
  if (store) {
    results = results.filter((p) => offersForCountry(p, country).some((o) => o.merchant === store));
  }
  if (inStockOnly) {
    results = results.filter((p) => offersForCountry(p, country).some((o) => o.inStock));
  }
  if (minPrice !== null && Number.isFinite(minPrice)) {
    results = results.filter((p) => lowestOfferFor(p, country).price >= minPrice);
  }
  if (maxPrice !== null && Number.isFinite(maxPrice)) {
    results = results.filter((p) => lowestOfferFor(p, country).price <= maxPrice);
  }
  if (minRating !== null && Number.isFinite(minRating)) {
    results = results.filter((p) => (lowestOfferFor(p, country).rating ?? 0) >= minRating);
  }

  results = [...results].sort((a, b) => {
    const oa = lowestOfferFor(a, country);
    const ob = lowestOfferFor(b, country);
    switch (sort) {
      case "price-high":
        return ob.price - oa.price;
      case "rating":
        return (ob.rating ?? 0) - (oa.rating ?? 0);
      case "discount":
        return (ob.discountPct ?? 0) - (oa.discountPct ?? 0);
      case "trending":
        return b.trendScore - a.trendScore;
      default:
        return oa.price - ob.price;
    }
  });

  if (q) {
    await appendSearchQuery({ query: q, resultCount: results.length, searchedAt: new Date().toISOString() });
  }

  const brands = getAllBrands();
  const stores = affiliateAdapters.map((a) => a.merchantName);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-6">Search &amp; filter products</h1>

      <div className="max-w-xl mb-6">
        <SearchAutocomplete defaultValue={sp.q ?? ""} variant="page" />
      </div>

      {/* Filters bar */}
      <form action="/search" method="GET" className="rounded-lg border border-[var(--color-border)] bg-white p-4 mb-8">
        <input type="hidden" name="q" value={sp.q ?? ""} />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Category</label>
            <select name="category" defaultValue={category} className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5">
              <option value="">All</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Brand</label>
            <select name="brand" defaultValue={brand} className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5">
              <option value="">All</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Store</label>
            <select name="store" defaultValue={store} className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5">
              <option value="">Any store</option>
              {stores.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Min price</label>
            <input type="number" name="minPrice" defaultValue={sp.minPrice ?? ""} placeholder="0" className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5" />
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Max price</label>
            <input type="number" name="maxPrice" defaultValue={sp.maxPrice ?? ""} placeholder="Any" className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5" />
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Min rating</label>
            <select name="minRating" defaultValue={sp.minRating ?? ""} className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5">
              <option value="">Any</option>
              <option value="4">4.0 ★ &amp; up</option>
              <option value="4.3">4.3 ★ &amp; up</option>
              <option value="4.5">4.5 ★ &amp; up</option>
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Sort by</label>
            <select name="sort" defaultValue={sort} className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5">
              <option value="price-low">Lowest price</option>
              <option value="price-high">Highest price</option>
              <option value="rating">Highest rating</option>
              <option value="discount">Best discount</option>
              <option value="trending">Trending</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="inStock" value="1" defaultChecked={inStockOnly} className="accent-[var(--color-signal)]" />
            <span>In-stock only</span>
          </label>
          <div className="flex items-center gap-2">
            <Link href="/search" className="text-[var(--color-slate-soft)] hover:underline">
              Reset
            </Link>
            <button type="submit" className="rounded bg-[var(--color-ink)] text-white px-4 py-1.5 font-medium">
              Apply filters
            </button>
          </div>
        </div>
      </form>

      {hasFilter ? (
        <>
          <p className="text-sm text-[var(--color-slate-soft)] mb-4">
            {results.length} product{results.length !== 1 ? "s" : ""}
            {q ? ` matching “${q}”` : ""}
          </p>
          {results.length === 0 ? (
            <div className="text-sm text-[var(--color-slate)]">
              No matches yet — try widening your filters or browsing{" "}
              <Link href="/trending" className="text-[var(--color-teal)] hover:underline">
                trending products
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} country={country} />
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-[var(--color-slate-soft)]">
          Enter a search term or choose filters above to compare products.
        </p>
      )}
    </div>
  );
}
