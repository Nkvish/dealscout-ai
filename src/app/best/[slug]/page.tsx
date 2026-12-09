import Link from "next/link";
import { notFound } from "next/navigation";
import { BEST_LISTS, getBestListBySlug } from "@/lib/editorial/guidesAndLists";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { lowestOfferFor } from "@/lib/mock-data";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { formatPrice } from "@/lib/countries";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import DealButton from "@/components/DealButton";
import { SITE_URL } from "@/lib/seo/site";
import type { Metadata } from "next";

export function generateStaticParams() {
  return BEST_LISTS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const list = getBestListBySlug(slug);
  if (!list) return {};
  return {
    title: list.title,
    description: list.subtitle,
    alternates: { canonical: `/best/${list.slug}` },
    openGraph: { title: list.title, description: list.subtitle, url: `/best/${list.slug}` },
  };
}

export default async function BestListPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const list = getBestListBySlug(slug);
  if (!list) return notFound();

  const country = await getSelectedCountry();
  const managed = await getManagedProducts();
  const byCategory = managed.filter((p) => p.categorySlug === list.categorySlug);
  const filtered = list.matchFilter ? byCategory.filter(list.matchFilter) : byCategory;
  const products = [...filtered].sort((a, b) => b.trendScore - a.trendScore);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: list.title,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/product/${p.slug}`,
      name: p.title,
    })),
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Best Products", href: "/best" },
          { label: list.title },
        ]}
      />

      <h1 className="font-display text-3xl md:text-4xl mb-3">{list.title}</h1>
      <p className="text-[var(--color-slate)] max-w-2xl mb-6">{list.intro}</p>

      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5 mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-slate-soft)] mb-2">
          How we compare
        </p>
        <ul className="text-sm text-[var(--color-slate)] list-disc list-inside space-y-1">
          {list.criteria.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </div>

      {/* Quick-picks summary table */}
      {products.length > 0 && (
        <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-x-auto mb-10">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Rank</th>
                <th className="px-4 py-2.5 font-medium">Product</th>
                <th className="px-4 py-2.5 font-medium">Key Spec</th>
                <th className="px-4 py-2.5 font-medium">Lowest Price</th>
                <th className="px-4 py-2.5 font-medium">Store</th>
                <th className="px-4 py-2.5 font-medium">Deal</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => {
                const best = lowestOfferFor(p, country);
                return (
                  <tr key={p.id} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-slate-soft)]">
                      #{idx + 1}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/product/${p.slug}`} className="hover:text-[var(--color-teal)]">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--color-slate)]">
                      {p.specs[0] ? `${p.specs[0].attribute}: ${p.specs[0].value}` : "—"}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                      {formatPrice(best.price, best.country)}
                    </td>
                    <td className="px-4 py-3 text-xs">{best.merchant}</td>
                    <td className="px-4 py-3">
                      <DealButton product={p} offer={best} country={country} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} country={country} />
        ))}
      </div>

      <p className="mt-6 text-xs text-[var(--color-slate-soft)]">
        Prices and availability may change. Please confirm the final price on the seller&apos;s website.
      </p>
    </div>
  );
}
