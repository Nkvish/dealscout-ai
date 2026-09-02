import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug } from "@/lib/mock-data";
import ComparisonTable from "@/components/ComparisonTable";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getSelectedCountry } from "@/lib/selectedCountry";
import type { Metadata } from "next";

// SEO-friendly comparison URL, e.g.
// /compare/aurawave-pro-earbuds-vs-nimbus-air-13-laptop
// (matches the spec's "/compare/iphone-16-vs-samsung-s25/" pattern)

function parseSlugs(slugsParam: string): string[] {
  return slugsParam.split("-vs-").filter(Boolean).slice(0, 4);
}

export function generateStaticParams() {
  // Pre-render every 2-way pairing of the mock catalog so real crawlers hit
  // static pages; larger catalogs would generate this from top search pairs
  // instead of the full cartesian product.
  const products = getAllProducts();
  const pairs: { slugs: string }[] = [];
  for (let i = 0; i < products.length; i++) {
    for (let j = i + 1; j < products.length; j++) {
      pairs.push({ slugs: `${products[i].slug}-vs-${products[j].slug}` });
    }
  }
  return pairs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slugs: string }>;
}): Promise<Metadata> {
  const { slugs } = await params;
  const productSlugs = parseSlugs(slugs);
  const products = productSlugs.map(getProductBySlug).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (products.length < 2) return {};

  const title = `${products.map((p) => p.title).join(" vs ")} — Compare`;
  const description = `Compare specs and prices: ${products.map((p) => p.title).join(" vs ")}.`;
  return {
    title,
    description,
    alternates: { canonical: `/compare/${slugs}` },
    openGraph: { title, description, url: `/compare/${slugs}` },
  };
}

export default async function CompareBySlugsPage({
  params,
}: {
  params: Promise<{ slugs: string }>;
}) {
  const { slugs } = await params;
  const country = await getSelectedCountry();
  const productSlugs = parseSlugs(slugs);
  const products = productSlugs.map(getProductBySlug).filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (products.length < 2) return notFound();

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4 pt-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Compare", href: "/compare" },
            { label: products.map((p) => p.title).join(" vs ") },
          ]}
        />
      </div>
      <ComparisonTable products={products} country={country} />
    </div>
  );
}
