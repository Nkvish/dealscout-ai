export const dynamic = "force-dynamic";

import { affiliateAdapters } from "@/lib/affiliates";
import { getConfiguredFeedSources } from "@/lib/affiliates/feedImporter";
import { MERCHANTS_BY_COUNTRY } from "@/lib/merchantsByCountry";
import { getCommissionRates } from "@/lib/tracking/commissionRates";
import { readFeedLogs, readLinkChecks } from "@/lib/tracking/store";
import AffiliateAdminClient from "./AffiliateAdminClient";

const REQUIRED_ENV: Record<string, string[]> = {
  Amazon: ["AMAZON_ACCESS_KEY", "AMAZON_SECRET_KEY", "AMAZON_PARTNER_TAG"],
  Flipkart: ["FLIPKART_AFFILIATE_ID", "FLIPKART_AFFILIATE_TOKEN"],
  eBay: ["EBAY_CLIENT_ID", "EBAY_CLIENT_SECRET", "EBAY_CAMPAIGN_ID"],
  Walmart: ["WALMART_PUBLISHER_ID", "WALMART_API_KEY"],
  AliExpress: ["ALIEXPRESS_APP_KEY", "ALIEXPRESS_APP_SECRET", "ALIEXPRESS_TRACKING_ID"],
  Myntra: ["MYNTRA_AFFILIATE_ID"],
  Croma: ["CROMA_AFFILIATE_ID"],
  "Reliance Digital": ["RELIANCE_DIGITAL_AFFILIATE_ID"],
  Snapdeal: ["SNAPDEAL_AFFILIATE_ID"],
  noon: ["NOON_AFFILIATE_ID"],
  "Sharaf DG": ["SHARAFDG_AFFILIATE_ID"],
  Extra: ["EXTRA_AFFILIATE_ID"],
  Jarir: ["JARIR_AFFILIATE_ID"],
};

function countriesServedBy(merchantName: string): string[] {
  return Object.entries(MERCHANTS_BY_COUNTRY)
    .filter(([, merchants]) => merchants.includes(merchantName))
    .map(([country]) => country);
}

export default async function AffiliateProgramsPage() {
  const [rates, checks, logs] = await Promise.all([
    getCommissionRates(),
    readLinkChecks(),
    readFeedLogs(),
  ]);
  const feeds = getConfiguredFeedSources();
  const feedMerchants = new Set(feeds.map((f) => f.merchant));

  return (
    <div>
      <h2 className="font-display text-xl mb-1">Affiliate programs</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        API keys and feed URLs are configured through environment variables only. Active network feeds:{" "}
        <strong>{feeds.length}</strong> ({Array.from(feedMerchants).join(", ") || "none yet"}).
      </p>

      <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
            <tr>
              <th className="px-4 py-2 font-medium">Program</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Countries served</th>
              <th className="px-4 py-2 font-medium">Required env vars</th>
            </tr>
          </thead>
          <tbody>
            {affiliateAdapters.map((a) => {
              const isLive = a.isConfigured() || feedMerchants.has(a.merchantName);
              return (
                <tr key={a.merchantName} className="border-t border-[var(--color-border)]">
                  <td className="px-4 py-3 font-medium">{a.merchantName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {isLive ? (
                      <span className="text-[var(--color-signal)]">● Live</span>
                    ) : (
                      <span className="text-[var(--color-amber)]">● Mock mode</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {countriesServedBy(a.merchantName).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-slate-soft)]">
                    {REQUIRED_ENV[a.merchantName]?.join(", ")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AffiliateAdminClient
        merchants={affiliateAdapters.map((a) => a.merchantName)}
        initialRates={rates}
        initialChecks={checks}
        initialLogs={logs}
        feedCount={feeds.length}
      />
    </div>
  );
}
