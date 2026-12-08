import Link from "next/link";
import { BEST_LISTS } from "@/lib/editorial/guidesAndLists";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Best Products 2026",
  description: "Data-driven best product lists ranked by verified specs, trend momentum, and multi-store pricing.",
  alternates: { canonical: "/best" },
};

export default function BestListsIndexPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Best Products" }]} />
      <h1 className="font-display text-3xl mb-2">Best products in 2026</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Category roundups built from verified product specifications and live store comparisons.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BEST_LISTS.map((list) => (
          <Link
            key={list.slug}
            href={`/best/${list.slug}`}
            className="rounded-lg border border-[var(--color-border)] bg-white p-5 hover:border-[var(--color-teal)] transition-colors flex flex-col"
          >
            <span className="font-mono text-xs text-[var(--color-teal)] uppercase tracking-wider mb-1">
              {list.categorySlug.replace("-", " ")} · {list.year}
            </span>
            <h2 className="font-display text-xl text-[var(--color-ink)] mb-2">{list.title}</h2>
            <p className="text-sm text-[var(--color-slate)] flex-1">{list.subtitle}</p>
            <span className="text-xs text-[var(--color-teal)] font-medium mt-4">
              View top picks →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
