import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cookie policy" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Cookie policy</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>We use essential cookies to keep the site functional (e.g. remembering your currency/country) and analytics cookies to understand which pages and comparisons are useful. Affiliate networks may set their own tracking cookies once you click through to their site.</p>
        <p>You can control cookies through your browser settings at any time.</p>
      </div>
    </div>
  );
}
