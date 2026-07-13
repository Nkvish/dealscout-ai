import type { Metadata } from "next";

export const metadata: Metadata = { title: "Disclaimer" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Disclaimer</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>Product information is aggregated from official affiliate feeds/APIs. AI-generated summaries are editorial in nature and reflect verified specifications, not personal testing by our team unless stated otherwise.</p>
        <p>We are not responsible for pricing errors, stock changes, or shipping issues on third-party merchant sites.</p>
      </div>
    </div>
  );
}
