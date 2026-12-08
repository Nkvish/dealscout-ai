"use client";

import Link from "next/link";
import { RECENT_KEY, useSlugList } from "@/lib/clientStorage";
import { getProductBySlug, lowestOfferFor } from "@/lib/mock-data";
import { CountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";
import ProductImage from "./ProductImage";

export default function RecentlyViewedStrip({
  country = DEFAULT_COUNTRY,
  excludeSlug,
}: {
  country?: CountryCode;
  excludeSlug?: string;
}) {
  const slugs = useSlugList(RECENT_KEY).filter((s) => s !== excludeSlug).slice(0, 4);
  const products = slugs
    .map(getProductBySlug)
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (products.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h2 className="font-display text-2xl mb-5">Recently viewed</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {products.map((p) => {
          const best = lowestOfferFor(p, country);
          return (
            <Link
              key={p.id}
              href={`/product/${p.slug}`}
              className="group flex flex-col rounded-lg border border-[var(--color-border)] bg-white overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-[var(--color-paper-dim)]">
                <ProductImage src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-slate-soft)]">{p.brand}</p>
                <p className="font-display text-sm leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-teal)] truncate">
                  {p.title}
                </p>
                <p className="font-mono text-sm font-semibold mt-1">{formatPrice(best.price, best.country)}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
