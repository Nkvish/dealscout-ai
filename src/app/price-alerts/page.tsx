import { getManagedProducts } from "@/lib/admin/catalogStore";
import { lowestOfferFor } from "@/lib/mock-data";
import { getSelectedCountry } from "@/lib/selectedCountry";
import Breadcrumbs from "@/components/Breadcrumbs";
import PriceAlertsClient from "./PriceAlertsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Price-drop alerts",
  description: "Set email price-drop alerts for tracked products across verified affiliate stores.",
  alternates: { canonical: "/price-alerts" },
};

export default async function PriceAlertsPage() {
  const country = await getSelectedCountry();
  const managed = await getManagedProducts();
  const products = managed.map((p) => {
    const best = lowestOfferFor(p, country);
    return {
      slug: p.slug,
      title: p.title,
      currentPrice: best.price,
      country: best.country,
    };
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Price Alerts" }]} />
      <h1 className="font-display text-3xl mb-2">Email price-drop alerts</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Pick a target price and get notified when a verified store offer drops to or below your budget.
      </p>

      <PriceAlertsClient products={products} defaultCountry={country} />
    </div>
  );
}
