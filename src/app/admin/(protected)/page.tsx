export const dynamic = "force-dynamic";

import Link from "next/link";
import { getAllProducts } from "@/lib/mock-data";
import { affiliateAdapters, configuredAdapters } from "@/lib/affiliates";
import { contentStats } from "@/lib/ai/sampleContentStats";
import { totalClicks } from "@/lib/tracking/stats";

function Card({ label, value, href, tone }: { label: string; value: string | number; href: string; tone?: "amber" | "signal" }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-[var(--color-border)] bg-white p-5 hover:border-[var(--color-teal)] transition-colors"
    >
      <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">{label}</p>
      <p
        className={`font-display text-3xl mt-1 ${
          tone === "amber" ? "text-[var(--color-amber)]" : tone === "signal" ? "text-[var(--color-signal)]" : ""
        }`}
      >
        {value}
      </p>
    </Link>
  );
}

export default function AdminDashboard() {
  const products = getAllProducts();
  const configured = configuredAdapters();
  const stats = contentStats();

  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <Card label="Products" value={products.length} href="/admin/products" />
        <Card
          label="Affiliate programs live"
          value={`${configured.length} / ${affiliateAdapters.length}`}
          href="/admin/affiliate-programs"
          tone={configured.length === 0 ? "amber" : "signal"}
        />
        <Card
          label="AI content flagged for review"
          value={stats.flaggedItems}
          href="/admin/products"
          tone={stats.flaggedItems > 0 ? "amber" : "signal"}
        />
        <Card label="AI content approved" value={`${stats.approvedItems} / ${stats.totalItems}`} href="/admin/products" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <Card label="Affiliate clicks tracked" value={totalClicks()} href="/admin/analytics" />
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-display text-lg mb-3">What needs attention</h2>
        <ul className="text-sm space-y-2">
          {configured.length === 0 && (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-amber)]">●</span>
              No affiliate programs are configured yet — every adapter is in mock mode.
              Add credentials in <code className="bg-[var(--color-paper-dim)] px-1 rounded">.env</code>{" "}
              (see <Link href="/admin/affiliate-programs" className="text-[var(--color-teal)] hover:underline">Affiliate programs</Link>).
            </li>
          )}
          {stats.flaggedItems > 0 ? (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-amber)]">●</span>
              {stats.flaggedItems} AI content item(s) flagged by guardrails — review before publishing.
            </li>
          ) : (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-signal)]">●</span>
              No AI content is currently flagged by the hallucination guardrails.
            </li>
          )}
          <li className="flex items-start gap-2">
            <span className="text-[var(--color-slate-soft)]">●</span>
            Click-tracking and revenue reporting land in Phase 6 — the Analytics
            tab shows the planned layout with sample data until then.
          </li>
        </ul>
      </div>
    </div>
  );
}
