import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Croma affiliate adapter (India electronics retailer). Requires an
// approved Croma/Vishal affiliate network account.
export const cromaAdapter: AffiliateAdapter = {
  merchantName: "Croma",
  isConfigured() {
    return Boolean(process.env.CROMA_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[cromaAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Croma API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.CROMA_AFFILIATE_ID || "MOCK_CROMA_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
