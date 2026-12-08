import Link from "next/link";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { ALL_CATEGORIES } from "@/lib/categories";
import {
  TREND_SOURCES,
  TrendPeriod,
  TrendSourceId,
  productTrendSources,
  readTrendConfig,
  scoreForPeriod,
} from "@/lib/trends/sources";
import ProductCard from "@/components/ProductCard";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { COUNTRIES } from "@/lib/countries";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trending now",
  description:
    "Products with the fastest-rising interest right now across Google Trends, Amazon Best Sellers, eBay Trending, and Flipkart feeds.",
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; period?: string; source?: string }>;
}) {
  const sp = await searchParams;
  const country = await getSelectedCountry();

  const activeCategory = sp.category || "all";
  const activePeriod: TrendPeriod =
    sp.period === "24h" || sp.period === "30d" ? sp.period : "7d";
  const activeSource = (sp.source as TrendSourceId | "all") || "all";

  const trendConfig = await readTrendConfig();
  let products = await getManagedProducts();
  if (activeCategory !== "all") {
    products = products.filter((p) => p.categorySlug === activeCategory);
  }
  if (activeSource !== "all") {
    products = products.filter((p) => productTrendSources(p, trendConfig).includes(activeSource));
  }

  const ranked = [...products]
    .map((p) => ({ product: p, score: scoreForPeriod(p, activePeriod, country, trendConfig) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);

  function buildHref(overrides: { category?: string; period?: string; source?: string }) {
    const params = new URLSearchParams();
    const cat = overrides.category ?? activeCategory;
    const per = overrides.period ?? activePeriod;
    const src = overrides.source ?? activeSource;
    if (cat !== "all") params.set("category", cat);
    if (per !== "7d") params.set("period", per);
    if (src !== "all") params.set("source", src);
    const qs = params.toString();
    return qs ? `/trending?${qs}` : "/trending";
  }

  const periods: { id: TrendPeriod; label: string }[] = [
    { id: "24h", label: "Last 24 hours" },
    { id: "7d", label: "Last 7 days" },
    { id: "30d", label: "Last 30 days" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <h1 className="font-display text-3xl">Trending now</h1>
        <span className="font-mono text-xs text-[var(--color-slate-soft)]">
          Region: {COUNTRIES[country].name} · {ranked.length} products
        </span>
      </div>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        Aggregated from legal demand signals — Google Trends, official marketplace best-seller
        feeds, site search behavior, and manually curated keywords.
      </p>

      {/* Time period + Trend source filters */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-4 mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-[var(--color-slate-soft)] mr-1">Time period:</span>
          {periods.map((per) => (
            <Link
              key={per.id}
              href={buildHref({ period: per.id })}
              className={`px-3 py-1.5 rounded-full border ${
                activePeriod === per.id
                  ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                  : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
              }`}
            >
              {per.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-[var(--color-slate-soft)] mr-1">Trend source:</span>
          <Link
            href={buildHref({ source: "all" })}
            className={`px-3 py-1.5 rounded-full border ${
              activeSource === "all"
                ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
                : "border-[var(--color-border)] hover:border-[var(--color-teal)]"
            }`}
          >
            All sources
          </Link>
          {TREND_SOURCES.map((src) => (
            <Link
              key={src.id}
              href={buildHref({ source: src.id })}
              className={`px-3 py-1.5 rounded-full border ${
                activeSource === src.id
                  ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
                  : "border-[var(--color-border)] hover:border-[var(--color-teal)]"
              }`}
            >
              {src.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-[var(--color-slate-soft)] mr-1">Category:</span>
          <Link
            href={buildHref({ category: "all" })}
            className={`px-2.5 py-1 rounded-full border ${
              activeCategory === "all"
                ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
            }`}
          >
            All categories
          </Link>
          {ALL_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={buildHref({ category: cat.slug })}
              className={`px-2.5 py-1 rounded-full border ${
                activeCategory === cat.slug
                  ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                  : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {ranked.length === 0 ? (
        <p className="text-sm text-[var(--color-slate)]">
          No trending products match this filter combination.{" "}
          <Link href="/trending" className="text-[var(--color-teal)] underline">
            Reset filters
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {ranked.map(({ product }) => (
            <ProductCard key={product.id} product={product} country={country} />
          ))}
        </div>
      )}
    </div>
  );
}
