import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Reliance Digital affiliate adapter (India electronics retailer),
// typically accessed via an affiliate network like Vcommission or Admitad.
export const relianceDigitalAdapter: AffiliateAdapter = {
  merchantName: "Reliance Digital",
  isConfigured() {
    return Boolean(process.env.RELIANCE_DIGITAL_AFFILIATE_ID);
  },
  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[relianceDigitalAdapter] not configured — mock mode, returning []");
      return [];
    }
    throw new Error(`Reliance Digital API integration not implemented yet (query: ${query})`);
  },
  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.RELIANCE_DIGITAL_AFFILIATE_ID || "MOCK_RD_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
