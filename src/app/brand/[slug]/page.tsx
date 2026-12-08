import { notFound } from "next/navigation";
import { getAllBrands, getBrandBySlug, slugifyBrand } from "@/lib/mock-data";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { SITE_URL } from "@/lib/seo/site";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllBrands().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) return {};
  return {
    title: `${brand.name} Products — Compare Prices`,
    description: `Compare live prices, specs, and discounts for ${brand.name} products across verified affiliate stores.`,
    alternates: { canonical: `/brand/${slug}` },
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = getBrandBySlug(slug);
  if (!brand) return notFound();

  const country = await getSelectedCountry();
  const managed = await getManagedProducts();
  const products = managed.filter((p) => slugifyBrand(p.brand) === slug);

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
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Brands", href: "/brands" },
          { label: brand.name },
        ]}
      />
      <h1 className="font-display text-3xl mb-2">{brand.name}</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        {products.length} product{products.length !== 1 ? "s" : ""} in {brand.categories.join(", ")}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} country={country} />
        ))}
      </div>
    </div>
  );
}
