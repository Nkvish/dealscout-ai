import Link from "next/link";
import { getPriceDropAmountPct, lowestOfferFor } from "@/lib/mock-data";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { ALL_CATEGORIES } from "@/lib/categories";
import { BEST_LISTS, BUYING_GUIDES } from "@/lib/editorial/guidesAndLists";
import ProductCard from "@/components/ProductCard";
import SearchAutocomplete from "@/components/SearchAutocomplete";
import NewsletterForm from "@/components/NewsletterForm";
import RecentlyViewedStrip from "@/components/RecentlyViewedStrip";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { COUNTRIES, formatPrice } from "@/lib/countries";

export default async function HomePage() {
  const country = await getSelectedCountry();
  const all = await getManagedProducts();
  const trending = [...all].sort((a, b) => b.trendScore - a.trendScore).slice(0, 8);
  const bestDeals = [...all]
    .sort((a, b) => (lowestOfferFor(b, country).discountPct ?? 0) - (lowestOfferFor(a, country).discountPct ?? 0))
    .slice(0, 4);
  const priceDrops = [...all]
    .filter((p) => getPriceDropAmountPct(p, country) > 0)
    .sort((a, b) => getPriceDropAmountPct(b, country) - getPriceDropAmountPct(a, country))
    .slice(0, 4);
  const topRated = [...all]
    .sort((a, b) => (lowestOfferFor(b, country).rating ?? 0) - (lowestOfferFor(a, country).rating ?? 0))
    .slice(0, 4);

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
      <section className="bg-[#10182b] text-white">
        <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
          <p className="font-mono text-[var(--color-teal)] text-xs md:text-sm mb-3 tracking-wide">
            LIVE · {all.length} PRODUCTS TRACKED · SHIPPING TO {COUNTRIES[country].name.toUpperCase()}
          </p>
          <h1 className="font-display text-3xl md:text-5xl leading-tight max-w-2xl">
            Find the deal, skip the guesswork.
          </h1>
          <p className="mt-4 text-white/75 max-w-xl text-sm md:text-base">
            DealScout AI discovers trending products from approved feeds, compares live prices
            across Amazon, Flipkart, eBay, noon, and Walmart, and generates honest spec-grounded summaries.
          </p>
          <div className="mt-8 max-w-lg">
            <SearchAutocomplete
              variant="hero"
              placeholder="Try “earbuds”, “Nimbus”, or “air fryer”"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/70">
            <span>Popular:</span>
            <Link href="/best/best-wireless-earbuds-2026" className="underline hover:text-white">
              Best Wireless Earbuds 2026
            </Link>
            <span>·</span>
            <Link href="/best/best-laptops-2026" className="underline hover:text-white">
              Best Laptops 2026
            </Link>
            <span>·</span>
            <Link href="/trending" className="underline hover:text-white">
              Trending Now
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Carousel / Strip */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl">Trending now</h2>
            <p className="text-xs text-[var(--color-slate-soft)] mt-0.5">
              Ranked by search interest, marketplace best-sellers, and curated demand signals
            </p>
          </div>
          <Link href="/trending" className="text-sm text-[var(--color-teal)] hover:underline shrink-0">
            View all →
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-3 snap-x md:grid md:grid-cols-4 md:overflow-visible">
          {trending.slice(0, 4).map((p) => (
            <div key={p.id} className="min-w-[230px] snap-start md:min-w-0">
              <ProductCard product={p} country={country} />
            </div>
          ))}
        </div>
      </section>

      {/* Popular Categories (all 13 clickable) */}
      <section className="bg-[var(--color-paper-dim)] py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-2xl">Popular categories</h2>
            <Link href="/brands" className="text-sm text-[var(--color-teal)] hover:underline">
              Browse by brand →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {ALL_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="bg-white border border-[var(--color-border)] hover:border-[var(--color-teal)] rounded-full px-4 py-2 text-sm transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Deals Today */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Best deals today</h2>
          <Link href="/search?sort=discount" className="text-sm text-[var(--color-teal)] hover:underline">
            All discounts →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {bestDeals.map((p) => (
            <ProductCard key={p.id} product={p} country={country} />
          ))}
        </div>
      </section>

      {/* Recently Price-Dropped */}
      {priceDrops.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-12">
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="font-display text-2xl">Recently price-dropped</h2>
            <Link href="/price-alerts" className="text-sm text-[var(--color-teal)] hover:underline">
              Set price alerts →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {priceDrops.map((p) => (
              <ProductCard key={p.id} product={p} country={country} />
            ))}
          </div>
        </section>
      )}

      {/* Top-Rated Products */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display text-2xl">Top-rated products</h2>
          <Link href="/search?sort=rating" className="text-sm text-[var(--color-teal)] hover:underline">
            Explore top rated →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topRated.map((p) => (
            <ProductCard key={p.id} product={p} country={country} />
          ))}
        </div>
      </section>

      {/* Latest Buying Guides & Best Lists */}
      <section className="bg-[var(--color-paper-dim)] py-12">
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-2xl">Latest buying guides</h2>
              <Link href="/guides" className="text-sm text-[var(--color-teal)] hover:underline">
                All guides →
              </Link>
            </div>
            <div className="space-y-3">
              {BUYING_GUIDES.slice(0, 3).map((g) => (
                <Link
                  key={g.slug}
                  href={`/guides/${g.slug}`}
                  className="block rounded-lg border border-[var(--color-border)] bg-white p-4 hover:border-[var(--color-teal)] transition-colors"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--color-slate-soft)] mb-1">
                    <span className="uppercase">{g.categorySlug.replace("-", " ")}</span>
                    <span>{g.readTime}</span>
                  </div>
                  <p className="font-display text-base text-[var(--color-ink)]">{g.title}</p>
                  <p className="text-xs text-[var(--color-slate)] mt-1">{g.summary}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-2xl">Best of 2026 &amp; comparisons</h2>
              <Link href="/best" className="text-sm text-[var(--color-teal)] hover:underline">
                All lists →
              </Link>
            </div>
            <div className="space-y-3 mb-6">
              {BEST_LISTS.slice(0, 2).map((b) => (
                <Link
                  key={b.slug}
                  href={`/best/${b.slug}`}
                  className="block rounded-lg border border-[var(--color-border)] bg-white p-4 hover:border-[var(--color-teal)] transition-colors"
                >
                  <p className="font-display text-base text-[var(--color-ink)]">{b.title}</p>
                  <p className="text-xs text-[var(--color-slate)] mt-1">{b.subtitle}</p>
                </Link>
              ))}
            </div>

            <h3 className="font-display text-lg mb-3">Popular comparisons</h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {all.slice(0, 4).flatMap((p, i) =>
                all.slice(i + 1, i + 2).map((p2) => {
                  const o1 = lowestOfferFor(p, country);
                  const o2 = lowestOfferFor(p2, country);
                  return (
                    <Link
                      key={`${p.slug}-${p2.slug}`}
                      href={`/compare/${p.slug}-vs-${p2.slug}`}
                      className="border border-[var(--color-border)] rounded-lg px-3.5 py-2.5 text-xs hover:border-[var(--color-teal)] bg-white"
                    >
                      <span className="font-medium">{p.title}</span>{" "}
                      <span className="text-[var(--color-slate-soft)]">vs</span>{" "}
                      <span className="font-medium">{p2.title}</span>
                      <span className="block font-mono text-[var(--color-slate-soft)] mt-1">
                        From {formatPrice(o1.price, o1.country)} vs {formatPrice(o2.price, o2.country)}
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed (client-side when user has history) */}
      <RecentlyViewedStrip country={country} />

      {/* Newsletter signup */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-6 md:p-8">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-teal)] mb-1">
              Deal alerts digest
            </p>
            <h2 className="font-display text-2xl mb-2">Get trending products &amp; verified price drops</h2>
            <p className="text-sm text-[var(--color-slate)] mb-5">
              Zero spam — just curated weekly drops and trending movers for {COUNTRIES[country].name}.
            </p>
            <NewsletterForm country={country} />
          </div>
        </div>
      </section>
    </div>
  );
}
