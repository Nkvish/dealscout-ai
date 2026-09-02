import { getTrendingProducts } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";
import { getSelectedCountry } from "@/lib/selectedCountry";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trending now",
  description: "Products with the fastest-rising interest right now, based on tracked demand signals.",
};

export default async function TrendingPage() {
  const country = await getSelectedCountry();
  const trending = getTrendingProducts(50);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-2">Trending now</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Ranked by tracked demand signals — search interest, marketplace best-seller
        feeds, and site search behavior.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {trending.map((p) => (
          <ProductCard key={p.id} product={p} country={country} />
        ))}
      </div>
    </div>
  );
}
