import { getSelectedCountry } from "@/lib/selectedCountry";
import { COUNTRIES } from "@/lib/countries";
import Breadcrumbs from "@/components/Breadcrumbs";
import NewsletterForm from "@/components/NewsletterForm";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trending Newsletter",
  description: "Subscribe to DealScout AI for weekly trending products and verified price drops.",
  alternates: { canonical: "/newsletter" },
};

export default async function NewsletterPage() {
  const country = await getSelectedCountry();

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Newsletter" }]} />
      <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-teal)] mb-2">
        DealScout AI Digest · {COUNTRIES[country].name}
      </p>
      <h1 className="font-display text-3xl mb-3">Trending products &amp; verified price drops</h1>
      <p className="text-sm text-[var(--color-slate)] mb-6">
        Get a concise roundup of trending items, real 60-day price drops, and new buying guides—no
        sponsored spam, unsubscribe anytime.
      </p>

      <div className="rounded-xl border border-[var(--color-border)] bg-white p-6">
        <NewsletterForm country={country} />
      </div>
    </div>
  );
}
