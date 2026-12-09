import { notFound } from "next/navigation";
import { getAllProducts, getProductsByCategory, lowestOfferFor } from "@/lib/mock-data";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL } from "@/lib/seo/site";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { CountryCode, DEFAULT_COUNTRY } from "@/lib/countries";
import type { Metadata } from "next";

export function generateStaticParams() {
  const slugs = new Set(getAllProducts().map((p) => p.categorySlug));
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const products = getProductsByCategory(slug);
  const name = products[0]?.category ?? slug;
  return {
    title: `${name} — Compare prices`,
    description: `Compare ${name} prices across Amazon, Flipkart, and more.`,
    alternates: { canonical: `/category/${slug}` },
    openGraph: {
      title: `${name} — Compare prices`,
      description: `Compare ${name} prices across Amazon, Flipkart, and more.`,
      url: `/category/${slug}`,
    },
  };
}

type SortKey = "price-low" | "price-high" | "rating" | "discount" | "trending";

function sortProducts(products: ReturnType<typeof getProductsByCategory>, sort: SortKey, country: CountryCode = DEFAULT_COUNTRY) {
  const withOffer = products.map((p) => ({ p, best: lowestOfferFor(p, country) }));
  switch (sort) {
    case "price-high":
      withOffer.sort((a, b) => b.best.price - a.best.price);
      break;
    case "rating":
      withOffer.sort((a, b) => (b.best.rating ?? 0) - (a.best.rating ?? 0));
      break;
    case "discount":
      withOffer.sort((a, b) => (b.best.discountPct ?? 0) - (a.best.discountPct ?? 0));
      break;
    case "trending":
      withOffer.sort((a, b) => b.p.trendScore - a.p.trendScore);
      break;
    default:
      withOffer.sort((a, b) => a.best.price - b.best.price);
  }
  return withOffer.map((x) => x.p);
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; inStock?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = await getSelectedCountry();
  const managed = await getManagedProducts();
  const all = managed.filter((p) => p.categorySlug === slug);
  if (all.length === 0) return notFound();

  const sort = (resolvedSearchParams.sort as SortKey) || "price-low";
  const inStockOnly = resolvedSearchParams.inStock === "1";
  let products = sortProducts(all, sort, country);
  if (inStockOnly) {
    products = products.filter((p) => p.offers.some((o) => o.inStock));
  }

  const categoryName = all[0].category;
  const sortLinks: { key: SortKey; label: string }[] = [
    { key: "price-low", label: "Lowest price" },
    { key: "price-high", label: "Highest price" },
    { key: "rating", label: "Highest rating" },
    { key: "discount", label: "Best discount" },
    { key: "trending", label: "Most popular" },
  ];

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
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
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: categoryName }]} />
      <h1 className="font-display text-3xl mb-6">{categoryName}</h1>

      <div className="flex flex-wrap items-center gap-2 mb-8 text-sm">
        {sortLinks.map((s) => (
          <a
            key={s.key}
            href={`?sort=${s.key}${inStockOnly ? "&inStock=1" : ""}`}
            className={`px-3 py-1.5 rounded-full border ${
              sort === s.key
                ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
            }`}
          >
            {s.label}
          </a>
        ))}
        <a
          href={`?sort=${sort}${inStockOnly ? "" : "&inStock=1"}`}
          className={`px-3 py-1.5 rounded-full border ${
            inStockOnly
              ? "bg-[var(--color-signal)] text-white border-[var(--color-signal)]"
              : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
          }`}
        >
          In-stock only
        </a>
      </div>

      <p className="text-sm text-[var(--color-slate-soft)] mb-4">{products.length} products</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} country={country} />
        ))}
      </div>
    </div>
  );
}
