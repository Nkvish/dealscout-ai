import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Myntra Affiliate adapter (fashion/beauty focus). Requires an approved
// Myntra affiliate/partner account.
export const myntraAdapter: AffiliateAdapter = {
  merchantName: "Myntra",
  isConfigured() {
    return Boolean(process.env.MYNTRA_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[myntraAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Myntra API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.MYNTRA_AFFILIATE_ID || "MOCK_MYNTRA_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
