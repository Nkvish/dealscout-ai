import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-14 prose-sm">
      <h1 className="font-display text-3xl mb-6">Contact</h1>
      <div className="space-y-4 text-sm text-[var(--color-slate)]">
        <p>Questions, corrections, or a broken affiliate link to report? Reach us at <a href="mailto:hello@dealscout.ai" className="text-[var(--color-teal)]">hello@dealscout.ai</a>.</p>
      </div>
    </div>
  );
}
