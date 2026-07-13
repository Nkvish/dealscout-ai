import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Flipkart Affiliate API adapter. Requires an approved Flipkart Affiliate
// account; credentials go in FLIPKART_AFFILIATE_ID / FLIPKART_AFFILIATE_TOKEN.

export const flipkartAdapter: AffiliateAdapter = {
  merchantName: "Flipkart",

  isConfigured() {
    return Boolean(
      process.env.FLIPKART_AFFILIATE_ID && process.env.FLIPKART_AFFILIATE_TOKEN
    );
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[flipkartAdapter] not configured — mock mode, returning []");
      return [];
    }
    // TODO: call Flipkart Affiliate API product feed / search endpoint using
    // FLIPKART_AFFILIATE_ID / FLIPKART_AFFILIATE_TOKEN headers.
    throw new Error(`Flipkart API integration not implemented yet (query: ${query})`);
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.FLIPKART_AFFILIATE_ID || "MOCK_AFFID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "affid", value: affId },
      subId,
      subIdKey: "affExtParam1",
      utmCampaign: "product-page",
    });
  },
};
