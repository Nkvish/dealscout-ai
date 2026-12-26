import { CountryCode } from "@/lib/countries";
import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";
import { fetchFeedOffers } from "./feedImporter";

// noon affiliate adapter — GCC (UAE, Saudi Arabia).
// Supports automated product feeds via FEED_URL_NOON / FEED_URL_NOON_AE
// (e.g. from Admitad, ArabClicks, or DCMnetwork).

export const noonAdapter: AffiliateAdapter = {
  merchantName: "noon",

  isConfigured() {
    return Boolean(process.env.NOON_AFFILIATE_ID || process.env.FEED_URL_NOON || process.env.FEED_URL_NOON_AE);
  },

  async fetchOffers(query: string, country: CountryCode = "SA"): Promise<RawOffer[]> {
    const feedUrl = country === "AE" ? process.env.FEED_URL_NOON_AE || process.env.FEED_URL_NOON : process.env.FEED_URL_NOON;
    if (!feedUrl) {
      return [];
    }
    return fetchFeedOffers(
      {
        merchant: "noon",
        url: feedUrl,
        country: country === "AE" ? "AE" : "SA",
        currency: country === "AE" ? "AED" : "SAR",
      },
      query,
      10
    );
  },

  buildDeepLink(productUrl: string, subId?: string) {
    const affId = process.env.NOON_AFFILIATE_ID || "MOCK_NOON_ID";
    return appendTracking(productUrl, {
      affiliateParam: { key: "utm_source", value: affId },
      subId,
      subIdKey: "utm_content",
      utmCampaign: "product-page",
    });
  },
};
