import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Sharaf DG affiliate adapter — UAE electronics retailer, typically
// accessed via an affiliate network like Admitad or Awin.
export const sharafDgAdapter: AffiliateAdapter = {
  merchantName: "Sharaf DG",
  isConfigured() {
    return Boolean(process.env.SHARAFDG_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[sharafDgAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Sharaf DG API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.SHARAFDG_AFFILIATE_ID || "MOCK_SHARAFDG_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
