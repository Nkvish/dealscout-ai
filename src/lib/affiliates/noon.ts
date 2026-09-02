import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// noon affiliate adapter — the largest general marketplace across the
// GCC (UAE, Saudi Arabia, Egypt). Requires an approved noon Affiliate
// (via Admitad or noon's own program) account. noon.com serves multiple
// country storefronts (noon.com/uae-en/, noon.com/saudi-en/) — the
// correct storefront path must be baked into the product URL per market,
// not just the tracking params.
export const noonAdapter: AffiliateAdapter = {
  merchantName: "noon",
  isConfigured() {
    return Boolean(process.env.NOON_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[noonAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`noon API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.NOON_AFFILIATE_ID || "MOCK_NOON_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
