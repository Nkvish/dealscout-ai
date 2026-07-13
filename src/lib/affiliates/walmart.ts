import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Walmart Creator (formerly Walmart Affiliate/Impact) adapter. Requires an
// approved Walmart Creator account. Product data typically comes via the
// Walmart Affiliate API or a partner feed; deep links are built with the
// publisher ID issued at signup.

export const walmartAdapter: AffiliateAdapter = {
  merchantName: "Walmart",

  isConfigured() {
    return Boolean(process.env.WALMART_PUBLISHER_ID && process.env.WALMART_API_KEY);
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[walmartAdapter] not configured — mock mode, returning []");
      return [];
    }
    // TODO: call the Walmart Affiliate/Creator product feed or search API
    // using WALMART_API_KEY, filtered by `query`.
    throw new Error(`Walmart API integration not implemented yet (query: ${query})`);
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const publisherId = process.env.WALMART_PUBLISHER_ID || "MOCK_PUBLISHER";
    return appendTracking(productUrl, {
      affiliateParam: { key: "affp1", value: publisherId },
      subId,
      subIdKey: "u1",
      utmCampaign: "product-page",
    });
  },
};
