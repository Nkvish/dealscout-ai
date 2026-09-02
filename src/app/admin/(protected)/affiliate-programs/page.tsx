import { affiliateAdapters } from "@/lib/affiliates";
import { MERCHANTS_BY_COUNTRY } from "@/lib/merchantsByCountry";

// Static env-var requirement map per adapter, for display only — the actual
// check lives in each adapter's isConfigured().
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

export default function AffiliateProgramsPage() {
  return (
    <div>
      <h2 className="font-display text-xl mb-1">Affiliate programs</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        API keys are configured through environment variables only — never
        entered or stored in the admin UI. Copy <code className="bg-[var(--color-paper-dim)] px-1 rounded">.env.example</code> to{" "}
        <code className="bg-[var(--color-paper-dim)] px-1 rounded">.env</code> and fill in credentials to go live.
      </p>

      <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-hidden">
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
            {affiliateAdapters.map((a) => (
              <tr key={a.merchantName} className="border-t border-[var(--color-border)]">
                <td className="px-4 py-3 font-medium">{a.merchantName}</td>
                <td className="px-4 py-3">
                  {a.isConfigured() ? (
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
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-white p-4">
        <h3 className="text-sm font-medium mb-2">Broken affiliate-link monitor</h3>
        <p className="text-sm text-[var(--color-slate-soft)]">
          No links have been checked yet — this connects to a scheduled job
          (Phase 8 background jobs) that HEAD-requests every stored{" "}
          <code className="bg-[var(--color-paper-dim)] px-1 rounded">AffiliateLink.deepLink</code>{" "}
          and flags non-2xx responses here.
        </p>
      </div>
    </div>
  );
}
