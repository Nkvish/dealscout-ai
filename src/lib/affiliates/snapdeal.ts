import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Snapdeal affiliate adapter (India general marketplace).
export const snapdealAdapter: AffiliateAdapter = {
  merchantName: "Snapdeal",
  isConfigured() {
    return Boolean(process.env.SNAPDEAL_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[snapdealAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Snapdeal API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.SNAPDEAL_AFFILIATE_ID || "MOCK_SNAPDEAL_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "aff_id", value: affId },
      subId,
      subIdKey: "sub_id",
      utmCampaign: "product-page",
    });
  },
};
