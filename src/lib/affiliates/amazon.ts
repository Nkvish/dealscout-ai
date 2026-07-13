import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Amazon Associates / Product Advertising API adapter.
// Real integration requires an approved Associates account + PA-API 5.0
// credentials. Until AMAZON_ACCESS_KEY / AMAZON_SECRET_KEY / AMAZON_PARTNER_TAG
// are set, this adapter runs in mock mode and returns no live offers —
// callers should fall back to src/lib/mock-data.ts.

export const amazonAdapter: AffiliateAdapter = {
  merchantName: "Amazon",

  isConfigured() {
    return Boolean(
      process.env.AMAZON_ACCESS_KEY &&
        process.env.AMAZON_SECRET_KEY &&
        process.env.AMAZON_PARTNER_TAG
    );
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[amazonAdapter] not configured — mock mode, returning []");
      return [];
    }
    // TODO: call PA-API 5.0 SearchItems / GetItems here using
    // process.env.AMAZON_ACCESS_KEY / AMAZON_SECRET_KEY, signed per AWS SigV4.
    throw new Error(`Amazon PA-API integration not implemented yet (query: ${query})`);
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const tag = process.env.AMAZON_PARTNER_TAG || "MOCK_TAG";
    return appendTracking(productUrl, {
      affiliateParam: { key: "tag", value: tag },
      subId,
      subIdKey: "ascsubtag",
      utmCampaign: "product-page",
    });
  },
};
