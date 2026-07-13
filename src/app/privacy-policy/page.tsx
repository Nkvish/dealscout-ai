import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Privacy policy</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>We collect the minimum data needed to operate DealScout AI: pages you visit, searches you run, and — if you opt in — your email for price alerts or the newsletter. Wishlist data is stored locally on your device unless you create an account.</p>
        <p>We do not sell personal data. Aggregated, anonymized click data is shared with affiliate networks only as required to attribute commissions.</p>
        <p>Contact us via the <a href="/contact" className="text-[var(--color-teal)]">contact page</a> for data access or deletion requests.</p>
      </div>
    </div>
  );
}
