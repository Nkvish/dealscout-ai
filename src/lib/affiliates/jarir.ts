import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Jarir Bookstore affiliate adapter — major Saudi retailer for
// electronics, books, and office supplies.
export const jarirAdapter: AffiliateAdapter = {
  merchantName: "Jarir",
  isConfigured() {
    return Boolean(process.env.JARIR_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[jarirAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Jarir API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.JARIR_AFFILIATE_ID || "MOCK_JARIR_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
