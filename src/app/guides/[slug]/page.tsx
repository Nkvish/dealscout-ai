import Link from "next/link";
import { notFound } from "next/navigation";
import { BUYING_GUIDES, getBuyingGuideBySlug } from "@/lib/editorial/guidesAndLists";
import { getProductsByCategory } from "@/lib/mock-data";
import { getSelectedCountry } from "@/lib/selectedCountry";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import type { Metadata } from "next";

export function generateStaticParams() {
  return BUYING_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getBuyingGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function BuyingGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getBuyingGuideBySlug(slug);
  if (!guide) return notFound();

  const country = await getSelectedCountry();
  const picks = getProductsByCategory(guide.categorySlug).slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Buying Guides", href: "/guides" },
          { label: guide.title },
        ]}
      />

      <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-teal)] mb-2">
        {guide.categorySlug.replace("-", " ")} · {guide.readTime}
      </p>
      <h1 className="font-display text-3xl md:text-4xl mb-4">{guide.title}</h1>
      <p className="text-base text-[var(--color-slate)] mb-8 max-w-2xl">{guide.summary}</p>

      <div className="space-y-4 mb-10">
        <h2 className="font-display text-2xl">What to check before buying</h2>
        {guide.checklist.map((item, i) => (
          <div key={i} className="rounded-lg border border-[var(--color-border)] bg-white p-5">
            <h3 className="font-medium text-base mb-1">
              {i + 1}. {item.heading}
            </h3>
            <p className="text-sm text-[var(--color-slate)]">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-amber-soft)]/50 p-5 mb-12">
        <h2 className="font-display text-lg mb-2">Common mistakes to avoid</h2>
        <ul className="list-disc list-inside text-sm text-[var(--color-slate)] space-y-1">
          {guide.avoidMistakes.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </div>

      {picks.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-2xl">Recommended products to compare</h2>
            <Link
              href={`/category/${guide.categorySlug}`}
              className="text-sm text-[var(--color-teal)] hover:underline"
            >
              View full category →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {picks.map((p) => (
              <ProductCard key={p.id} product={p} country={country} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
