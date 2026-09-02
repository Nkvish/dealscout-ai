import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Extra (eXtra Stores) affiliate adapter — Saudi Arabia's largest
// electronics retailer, typically accessed via Admitad.
export const extraAdapter: AffiliateAdapter = {
  merchantName: "Extra",
  isConfigured() {
    return Boolean(process.env.EXTRA_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[extraAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Extra API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.EXTRA_AFFILIATE_ID || "MOCK_EXTRA_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
