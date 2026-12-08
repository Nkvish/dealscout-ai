import Link from "next/link";
import { BUYING_GUIDES } from "@/lib/editorial/guidesAndLists";
import Breadcrumbs from "@/components/Breadcrumbs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buying Guides",
  description: "Practical, spec-grounded buying guides to help you compare before clicking buy.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndexPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Buying Guides" }]} />
      <h1 className="font-display text-3xl mb-2">Buying guides</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Checklists and spec guidance so you know what matters before comparing store offers.
      </p>

      <div className="grid md:grid-cols-2 gap-5">
        {BUYING_GUIDES.map((g) => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            className="rounded-lg border border-[var(--color-border)] bg-white p-6 hover:border-[var(--color-teal)] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[var(--color-slate-soft)] mb-2">
              <span className="uppercase tracking-wider">{g.categorySlug.replace("-", " ")}</span>
              <span>{g.readTime}</span>
            </div>
            <h2 className="font-display text-xl text-[var(--color-ink)] mb-2">{g.title}</h2>
            <p className="text-sm text-[var(--color-slate)]">{g.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
