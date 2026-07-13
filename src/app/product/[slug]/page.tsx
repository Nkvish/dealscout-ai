import { notFound } from "next/navigation";
import { getProductBySlug, getAllProducts, getProductsByCategory } from "@/lib/mock-data";
import PricePulse from "@/components/PricePulse";
import DealButton from "@/components/DealButton";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.title} — Price Comparison`,
    description: product.aiSummary,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.title} — Price Comparison`,
      description: product.aiSummary,
      url: `/product/${product.slug}`,
      images: product.images.length ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return notFound();

  const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    brand: product.brand,
    image: product.images,
    description: product.aiSummary,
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
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: product.category, href: `/category/${product.categorySlug}` },
          { label: product.title },
        ]}
      />

      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-[var(--color-paper-dim)] rounded-lg overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">{product.brand}</p>
          <h1 className="font-display text-3xl mt-1">{product.title}</h1>
          <p className="mt-3 text-[var(--color-slate)]">{product.aiSummary}</p>
          <p className="text-xs text-[var(--color-slate-soft)] mt-1">AI-generated summary from verified product data</p>

          <div className="mt-6 flex items-center gap-3">
            <PricePulse history={product.priceHistory} width={100} height={32} />
            <span className="text-xs text-[var(--color-slate-soft)]">Price trend, last 60 days</span>
          </div>

          <div className="mt-8 rounded-lg border border-[var(--color-border)] overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
                <tr>
                  <th className="px-4 py-2 font-medium">Store</th>
                  <th className="px-4 py-2 font-medium">Price</th>
                  <th className="px-4 py-2 font-medium">Discount</th>
                  <th className="px-4 py-2 font-medium">Shipping</th>
                  <th className="px-4 py-2 font-medium">Rating</th>
                  <th className="px-4 py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {sortedOffers.map((o) => (
                  <tr key={o.id} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-3">{o.merchant}</td>
                    <td className="px-4 py-3 font-mono font-semibold">₹{o.price.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-[var(--color-signal)]">{o.discountPct ? `${o.discountPct}%` : "—"}</td>
                    <td className="px-4 py-3">{o.shipping}</td>
                    <td className="px-4 py-3">{o.rating ? `${o.rating} ★ (${o.reviewCount?.toLocaleString()})` : "—"}</td>
                    <td className="px-4 py-3">
                      <DealButton product={product} offer={o} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-[var(--color-slate-soft)]">
            Prices and availability may change. Please confirm the final price on the seller&apos;s website.
          </p>
          <p className="text-xs text-[var(--color-slate-soft)]">
            Price last updated: {new Date(sortedOffers[0].lastUpdated).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Specs */}
      <section className="mt-14 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="font-display text-xl mb-4">Specifications</h2>
          <dl className="text-sm divide-y divide-[var(--color-border)]">
            {product.specs.map((s, i) => (
              <div key={i} className="flex justify-between py-2">
                <dt className="text-[var(--color-slate-soft)]">{s.attribute}</dt>
                <dd className="font-medium">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="font-display text-xl mb-4">Should you buy it?</h2>
          <div className="mb-4">
            <p className="text-sm font-medium text-[var(--color-signal)] mb-1">Pros</p>
            <ul className="text-sm list-disc list-inside space-y-1">
              {product.pros.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="mb-4">
            <p className="text-sm font-medium text-[var(--color-slate)] mb-1">Cons</p>
            <ul className="text-sm list-disc list-inside space-y-1">
              {product.cons.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
          <p className="text-sm"><span className="font-medium">Best for:</span> {product.bestFor}</p>
          <p className="text-sm mt-1"><span className="font-medium">Avoid if:</span> {product.avoidIf}</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14 max-w-2xl">
        <h2 className="font-display text-xl mb-4">Frequently asked questions</h2>
        <div className="space-y-4">
          {product.faqs.map((f, i) => (
            <div key={i}>
              <p className="font-medium text-sm">{f.q}</p>
              <p className="text-sm text-[var(--color-slate)] mt-1">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related products — internal linking + alternates */}
      {(() => {
        const related = getProductsByCategory(product.categorySlug).filter((p) => p.slug !== product.slug);
        if (related.length === 0) return null;
        return (
          <section className="mt-14">
            <h2 className="font-display text-xl mb-4">You might also compare</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      })()}
    </div>
  );
}
