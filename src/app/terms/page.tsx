import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Terms and conditions</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>DealScout AI is an independent price-comparison service. We are not a retailer — all purchases happen on the merchant&apos;s own site, under their terms.</p>
        <p>We aim for accuracy but prices, stock, and offers can change between our last update and your purchase; always confirm final price and availability on the seller&apos;s page before buying.</p>
      </div>
    </div>
  );
}
