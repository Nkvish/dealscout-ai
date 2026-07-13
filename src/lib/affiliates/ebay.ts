import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// eBay Partner Network adapter. Requires an approved EPN account.
// Real integration uses the eBay Browse/Finding API for search + the EPN
// link-generation endpoint (or manual campid-based deep links) for tracking.

export const ebayAdapter: AffiliateAdapter = {
  merchantName: "eBay",

  isConfigured() {
    return Boolean(
      process.env.EBAY_CLIENT_ID &&
        process.env.EBAY_CLIENT_SECRET &&
        process.env.EBAY_CAMPAIGN_ID
    );
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[ebayAdapter] not configured — mock mode, returning []");
      return [];
    }
    // TODO: OAuth2 client-credentials flow with EBAY_CLIENT_ID/SECRET, then
    // call the Browse API's /item_summary/search with the query.
    throw new Error(`eBay Browse API integration not implemented yet (query: ${query})`);
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const campId = process.env.EBAY_CAMPAIGN_ID || "MOCK_CAMPID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "campid", value: campId },
      extraParams: { mkevt: "1", mkcid: "1" },
      subId,
      subIdKey: "customid",
      utmCampaign: "product-page",
    });
  },
};
