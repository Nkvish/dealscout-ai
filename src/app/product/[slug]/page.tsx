import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getProductsByCategory,
  lowestOfferFor,
  offersForCountry,
  isUsingCountryFallback,
  slugifyBrand,
} from "@/lib/mock-data";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { getProductEditorial } from "@/lib/ai/getProductEditorial";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { formatPrice, COUNTRIES } from "@/lib/countries";
import PricePulse from "@/components/PricePulse";
import OfferComparisonTable from "@/components/OfferComparisonTable";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import ProductQuickActions from "@/components/ProductQuickActions";
import PriceAlertForm from "@/components/PriceAlertForm";
import RecentlyViewedTracker from "@/components/RecentlyViewedTracker";
import RecentlyViewedStrip from "@/components/RecentlyViewedStrip";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const allManaged = await getManagedProducts(true);
  const product = allManaged.find((p) => p.slug === slug);
  if (!product) return {};
  const editorial = await getProductEditorial(product);
  const title = editorial.metaTitle || `${product.title} — Price Comparison`;
  const description = editorial.metaDescription || editorial.summary;
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title,
      description,
      url: `/product/${product.slug}`,
      images: /^https?:\/\//.test(product.images[0] ?? "") ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const allManaged = await getManagedProducts();
  const product = allManaged.find((p) => p.slug === slug);
  if (!product) return notFound();

  const editorial = await getProductEditorial(product);
  const country = await getSelectedCountry();

  const offers = offersForCountry(product, country);
  const usedCountryFallback = isUsingCountryFallback(product, country);
  const sortedOffers = [...offers].sort((a, b) => a.price - b.price);
  const otherMarketsCount = product.offers.length - offers.length;
  const bestOffer = sortedOffers[0] ?? lowestOfferFor(product, country);

  const ratedOffers = sortedOffers.filter((o) => typeof o.rating === "number");
  const totalReviews = ratedOffers.reduce((sum, o) => sum + (o.reviewCount ?? 0), 0);
  const avgRating =
    ratedOffers.length > 0
      ? Number((ratedOffers.reduce((sum, o) => sum + (o.rating ?? 0), 0) / ratedOffers.length).toFixed(1))
      : null;

  const related = getProductsByCategory(product.categorySlug).filter((p) => p.slug !== product.slug);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    sku: product.modelNumber,
    brand: { "@type": "Brand", name: product.brand },
    image: /^https?:\/\//.test(product.images[0] ?? "") ? product.images : undefined,
    description: editorial.summary,
    ...(avgRating && totalReviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: totalReviews,
          },
        }
      : {}),
    offers: sortedOffers.map((o) => ({
      "@type": "Offer",
      price: o.price,
      priceCurrency: o.currency,
      availability: o.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: o.affiliateUrl,
      seller: { "@type": "Organization", name: o.merchant },
    })),
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <RecentlyViewedTracker slug={product.slug} country={country} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: product.category, href: `/category/${product.categorySlug}` },
          { label: product.title },
        ]}
      />

      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-[var(--color-paper-dim)] rounded-lg overflow-hidden relative">
          <ProductImage src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
          {product.isSponsored && (
            <span className="absolute top-3 left-3 bg-[var(--color-ink)] text-white text-xs uppercase tracking-wider px-2.5 py-1 rounded">
              Sponsored placement
            </span>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-slate-soft)]">
              <Link
                href={`/brand/${slugifyBrand(product.brand)}`}
                className="uppercase tracking-wide font-medium hover:text-[var(--color-teal)]"
              >
                {product.brand}
              </Link>
              {product.modelNumber && (
                <>
                  <span>·</span>
                  <span className="font-mono">Model: {product.modelNumber}</span>
                </>
              )}
              <span>·</span>
              <Link href={`/category/${product.categorySlug}`} className="hover:text-[var(--color-teal)]">
                {product.category}
              </Link>
            </div>
            <h1 className="font-display text-3xl mt-1">{product.title}</h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-4">
            <span className="font-mono text-3xl font-semibold">
              {formatPrice(bestOffer.price, bestOffer.country)}
            </span>
            <span className="text-xs text-[var(--color-slate-soft)]">
              Lowest across {sortedOffers.length} store{sortedOffers.length !== 1 ? "s" : ""} ({bestOffer.merchant})
            </span>
            {avgRating && (
              <span className="text-xs font-medium text-[var(--color-ink)] bg-[var(--color-paper-dim)] px-2.5 py-1 rounded-full">
                {avgRating} ★ ({totalReviews.toLocaleString()} store reviews)
              </span>
            )}
          </div>

          <div>
            <p className="text-[var(--color-slate)]">{editorial.summary}</p>
            <p className="text-xs text-[var(--color-slate-soft)] mt-1">
              AI-generated summary from verified product data
            </p>
          </div>

          <ProductQuickActions slug={product.slug} />

          {/* Price history */}
          <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-medium text-[var(--color-ink)]">
                60-day price history ({bestOffer.merchant})
              </span>
              <PricePulse history={bestOffer.priceHistory} width={110} height={32} />
            </div>
            <div className="grid grid-cols-4 gap-2 text-[11px] font-mono text-[var(--color-slate-soft)]">
              {bestOffer.priceHistory.map((pt) => (
                <div key={pt.date} className="bg-[var(--color-paper-dim)] rounded px-2 py-1">
                  <div>{pt.date}</div>
                  <div className="font-semibold text-[var(--color-ink)]">
                    {formatPrice(pt.price, bestOffer.country)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <PriceAlertForm
            productSlug={product.slug}
            productTitle={product.title}
            suggestedPrice={bestOffer.price}
            country={bestOffer.country}
          />

          {usedCountryFallback && (
            <p className="text-xs bg-[var(--color-amber-soft)] text-[var(--color-ink)] rounded-md px-3 py-2">
              Not yet listed for {COUNTRIES[country].name} — showing India pricing instead.
            </p>
          )}
        </div>
      </div>

      {/* Price Comparison Table */}
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="font-display text-2xl">Compare prices across stores</h2>
          {sortedOffers.length > 0 && (
            <p className="text-xs text-[var(--color-slate-soft)]">
              Price last updated: {new Date(sortedOffers[0].lastUpdated).toLocaleString()}
            </p>
          )}
        </div>

        <OfferComparisonTable product={product} offers={offers} country={bestOffer.country} />

        {otherMarketsCount > 0 && (
          <p className="text-xs text-[var(--color-slate-soft)] mt-2">
            Also listed in {otherMarketsCount} other market{otherMarketsCount !== 1 ? "s" : ""} — switch country in the header to compare.
          </p>
        )}
      </section>

      {/* Specs & AI Editorial Review */}
      <section className="mt-14 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="font-display text-xl mb-4">Specifications</h2>
          <dl className="text-sm divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-white px-4">
            {product.specs.map((s, i) => (
              <div key={i} className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--color-slate-soft)]">{s.attribute}</dt>
                <dd className="font-medium text-right">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl mb-1">AI Product Overview &amp; Buyer Fit</h2>
            <p className="text-xs text-[var(--color-slate-soft)] mb-3">
              Editorial analysis generated strictly from verified specifications — never prices or stock.
            </p>
            <p className="text-sm text-[var(--color-slate)]">{editorial.description}</p>
          </div>

          {editorial.bestFor && (
            <div className="rounded-lg bg-[var(--color-signal-soft)] px-4 py-3 text-sm">
              <span className="font-semibold text-[var(--color-signal)]">Best for: </span>
              <span className="text-[var(--color-ink)]">{editorial.bestFor}</span>
            </div>
          )}

          {editorial.pros.length > 0 && (
            <div>
              <p className="text-sm font-medium text-[var(--color-signal)] mb-1">Key benefits</p>
              <ul className="text-sm list-disc list-inside space-y-1 text-[var(--color-slate)]">
                {editorial.pros.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {editorial.cons.length > 0 && (
            <div>
              <p className="text-sm font-medium text-[var(--color-ink)] mb-1">Key drawbacks</p>
              <ul className="text-sm list-disc list-inside space-y-1 text-[var(--color-slate)]">
                {editorial.cons.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {editorial.useCases.length > 0 && (
            <div>
              <p className="text-sm font-medium text-[var(--color-ink)] mb-1">Best use cases</p>
              <ul className="text-sm list-disc list-inside space-y-1 text-[var(--color-slate)]">
                {editorial.useCases.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {editorial.whoShouldBuy.length > 0 && (
              <div className="rounded-lg border border-[var(--color-border)] bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-signal)] mb-1.5">
                  Who should buy it
                </p>
                <ul className="text-xs space-y-1 text-[var(--color-slate)] list-disc list-inside">
                  {editorial.whoShouldBuy.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {editorial.whoShouldAvoid.length > 0 && (
              <div className="rounded-lg border border-[var(--color-border)] bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-amber)] mb-1.5">
                  Who should avoid it
                </p>
                <ul className="text-xs space-y-1 text-[var(--color-slate)] list-disc list-inside">
                  {editorial.whoShouldAvoid.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Buying Guide Note */}
      {editorial.buyingGuide && (
        <section className="mt-10 rounded-lg border border-[var(--color-border)] bg-white p-6">
          <h2 className="font-display text-lg mb-2">Buying guidance</h2>
          <p className="text-sm text-[var(--color-slate)]">{editorial.buyingGuide}</p>
        </section>
      )}

      {/* FAQ */}
      {editorial.faqs.length > 0 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="font-display text-xl mb-4">Frequently asked questions</h2>
          <div className="space-y-4">
            {editorial.faqs.map((f, i) => (
              <div key={i} className="rounded-lg border border-[var(--color-border)] bg-white p-4">
                <p className="font-medium text-sm">{f.q}</p>
                <p className="text-sm text-[var(--color-slate)] mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related products / Alternatives + Quick Compare links */}
      {related.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display text-xl">Alternatives &amp; related comparisons</h2>
            <Link
              href={`/compare/${product.slug}-vs-${related[0].slug}`}
              className="text-sm text-[var(--color-teal)] hover:underline"
            >
              Compare {product.title} vs {related[0].title} →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} country={country} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewedStrip country={country} excludeSlug={product.slug} />
    </div>
  );
}
