import type { Metadata } from "next";

export const metadata: Metadata = { title: "Affiliate disclosure" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Affiliate disclosure</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>DealScout AI participates in affiliate programs including Amazon Associates, Flipkart Affiliate, and the eBay Partner Network. We may earn a commission when you click through and buy something via links on this site, at no extra cost to you.</p>
        <p>Commissions do not influence which products we list or how we rank them in comparison tables. Prices, ratings, and availability shown come directly from each affiliate program&apos;s official feed or API and are labeled with a last-updated timestamp.</p>
        <p>AI-generated summaries, pros/cons, and buying guides are editorial content written from verified product data. They are clearly labeled and are never used to determine price, stock, or ratings.</p>
      </div>
    </div>
  );
}
