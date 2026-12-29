export const dynamic = "force-dynamic";

import Link from "next/link";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { affiliateAdapters, configuredAdapters } from "@/lib/affiliates";
import { getConfiguredFeedSources } from "@/lib/affiliates/feedImporter";
import { contentStats } from "@/lib/ai/sampleContentStats";
import { totalClicks, totalViews } from "@/lib/tracking/stats";
import { readNewsletterSubscribers, readPriceAlerts } from "@/lib/userEngagement";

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

export default async function AdminDashboard() {
  const [products, stats, clicks, views, allAlerts, allSubs] = await Promise.all([
    getManagedProducts(true),
    contentStats(),
    totalClicks(),
    totalViews(),
    readPriceAlerts(),
    readNewsletterSubscribers(),
  ]);
  const configured = configuredAdapters();
  const feeds = getConfiguredFeedSources();
  const feedMerchants = Array.from(new Set(feeds.map((f) => f.merchant)));
  const hasPartnerTagOnly = Boolean(process.env.AMAZON_PARTNER_TAG || process.env.NOON_AFFILIATE_ID);
  const liveCount = new Set([...configured.map((a) => a.merchantName), ...feedMerchants]).size;
  const alerts = allAlerts.filter((a) => a.isActive).length;
  const subs = allSubs.length;

  return (
    <div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <Card label="Products" value={products.length} href="/admin/products" />
        <Card
          label="Live feeds / programs"
          value={`${liveCount} (${feeds.length} feeds)`}
          href="/admin/affiliate-programs"
          tone={liveCount === 0 ? "amber" : "signal"}
        />
        <Card
          label="AI content flagged"
          value={stats.flaggedItems}
          href="/admin/products"
          tone={stats.flaggedItems > 0 ? "amber" : "signal"}
        />
        <Card label="AI content approved" value={`${stats.approvedItems} / ${stats.totalItems}`} href="/admin/products" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <Card label="Affiliate clicks" value={clicks} href="/admin/analytics" />
        <Card label="Product views" value={views} href="/admin/analytics" />
        <Card label="Active price alerts" value={alerts} href="/admin/settings" />
        <Card label="Newsletter subscribers" value={subs} href="/admin/settings" />
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-white p-6">
        <h2 className="font-display text-lg mb-3">What needs attention</h2>
        <ul className="text-sm space-y-2">
          {liveCount === 0 && !hasPartnerTagOnly && (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-amber)]">●</span>
              No affiliate feeds or APIs are configured yet — every adapter is in mock mode.
              Add credentials or <code className="bg-[var(--color-paper-dim)] px-1 rounded">FEED_URL_*</code> in environment variables{" "}
              (see <Link href="/admin/affiliate-programs" className="text-[var(--color-teal)] hover:underline">Affiliate programs</Link>).
            </li>
          )}
          {liveCount > 0 && (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-signal)]">●</span>
              {feeds.length} product feed URL(s) active across {feedMerchants.join(", ") || "configured adapters"} ({affiliateAdapters.length} adapters supported). Run{" "}
              <Link href="/admin/affiliate-programs" className="text-[var(--color-teal)] hover:underline">
                Auto-Sync Now
              </Link>{" "}
              to pull fresh offers.
            </li>
          )}
          {hasPartnerTagOnly && liveCount === 0 && (
            <li className="flex items-start gap-2">
              <span className="text-[var(--color-amber)]">●</span>
              Tracking IDs set, but no product feed URLs or PA-API keys are configured yet. Add <code className="bg-[var(--color-paper-dim)] px-1 rounded">FEED_URL_*</code> in Vercel to import live products.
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
            <span className="text-[var(--color-teal)]">●</span>
            Configure trend sources &amp; manual keywords under{" "}
            <Link href="/admin/trends" className="text-[var(--color-teal)] hover:underline">
              Trends &amp; keywords
            </Link>{" "}
            and manage commission estimates under{" "}
            <Link href="/admin/affiliate-programs" className="text-[var(--color-teal)] hover:underline">
              Affiliate programs
            </Link>.
          </li>
        </ul>
      </div>
    </div>
  );
}
