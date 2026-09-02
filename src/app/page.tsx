import Link from "next/link";
import { getTrendingProducts, getAllProducts } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { COUNTRIES } from "@/lib/countries";

export default async function HomePage() {
  const country = await getSelectedCountry();
  const trending = getTrendingProducts(6);
  const all = getAllProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section className="bg-[var(--color-ink)] text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <p className="font-mono text-[var(--color-teal)] text-sm mb-3 tracking-wide">
            LIVE · {all.length} PRODUCTS TRACKED · SHIPPING TO {COUNTRIES[country].name.toUpperCase()}
          </p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight max-w-2xl">
            Find the deal, skip the guesswork.
          </h1>
          <p className="mt-4 text-white/70 max-w-xl">
            DealScout AI tracks prices across Amazon, Flipkart, and more —
            and writes an honest, plain-language breakdown of what you&apos;re
            actually buying before you click.
          </p>
          <form action="/search" className="mt-8 flex max-w-lg">
            <input
              type="text"
              name="q"
              placeholder="Try “wireless earbuds under 3000”"
              className="flex-1 rounded-l-md px-4 py-3 text-[var(--color-ink)] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] px-6 rounded-r-md font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Trending */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Trending now</h2>
          <Link href="/trending" className="text-sm text-[var(--color-teal)] hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {trending.map((p) => (
            <ProductCard key={p.id} product={p} country={country} />
          ))}
        </div>
      </section>

      {/* Popular comparisons */}
      <section className="max-w-6xl mx-auto px-4 pb-14">
        <h2 className="font-display text-2xl mb-6">Popular comparisons</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {all.slice(0, 3).flatMap((p, i) =>
            all.slice(i + 1, i + 2).map((p2) => (
              <Link
                key={`${p.slug}-${p2.slug}`}
                href={`/compare/${p.slug}-vs-${p2.slug}`}
                className="border border-[var(--color-border)] rounded-lg px-4 py-3 text-sm hover:border-[var(--color-teal)] bg-white"
              >
                {p.title} <span className="text-[var(--color-slate-soft)]">vs</span> {p2.title}
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-[var(--color-paper-dim)] py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="font-display text-2xl mb-6">Popular categories</h2>
          <div className="flex flex-wrap gap-3">
            {["Electronics", "Laptops", "Fitness", "Mobile phones", "Home appliances", "Fashion"].map((c) => (
              <span
                key={c}
                className="bg-white border border-[var(--color-border)] rounded-full px-4 py-2 text-sm"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
