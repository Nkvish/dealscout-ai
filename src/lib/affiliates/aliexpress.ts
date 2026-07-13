import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// AliExpress Affiliate (Portals) adapter. Requires an approved AliExpress
// affiliate account with an App Key/Secret pair and a tracking ID, used to
// sign requests to the AliExpress Affiliate API (product query + link
// generation endpoints).

export const aliexpressAdapter: AffiliateAdapter = {
  merchantName: "AliExpress",

  isConfigured() {
    return Boolean(
      process.env.ALIEXPRESS_APP_KEY &&
        process.env.ALIEXPRESS_APP_SECRET &&
        process.env.ALIEXPRESS_TRACKING_ID
    );
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[aliexpressAdapter] not configured — mock mode, returning []");
      return [];
    }
    // TODO: call aliexpress.affiliate.product.query with an MD5/HMAC-signed
    // request built from ALIEXPRESS_APP_KEY/APP_SECRET, then
    // aliexpress.affiliate.link.generate to build the tracked deep link.
    throw new Error(`AliExpress Affiliate API integration not implemented yet (query: ${query})`);
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const trackingId = process.env.ALIEXPRESS_TRACKING_ID || "MOCK_TRACKING";
    return appendTracking(productUrl, {
      affiliateParam: { key: "aff_trace_key", value: trackingId },
      subId,
      subIdKey: "aff_sub",
      utmCampaign: "product-page",
    });
  },
};
