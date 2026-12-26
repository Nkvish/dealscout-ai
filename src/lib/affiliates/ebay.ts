import { CountryCode } from "@/lib/countries";
import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// eBay Partner Network + eBay Browse API adapter.
// Requires EBAY_CLIENT_ID, EBAY_CLIENT_SECRET, and EBAY_CAMPAIGN_ID.

let cachedToken: { token: string; expiresAt: number } | null = null;

const MARKETPLACE_BY_COUNTRY: Partial<Record<CountryCode, string>> = {
  US: "EBAY_US",
  GB: "EBAY_GB",
  DE: "EBAY_DE",
};

async function getEbayAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }
  const clientId = process.env.EBAY_CLIENT_ID!;
  const clientSecret = process.env.EBAY_CLIENT_SECRET!;
  const creds = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope",
  });

  if (!res.ok) {
    throw new Error(`eBay OAuth failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 7200) * 1000,
  };
  return cachedToken.token;
}

type EbaySearchItem = {
  itemId: string;
  title?: string;
  image?: { imageUrl?: string };
  price?: { value?: string; currency?: string };
  marketingPrice?: {
    originalPrice?: { value?: string };
    discountPercentage?: string;
  };
  itemWebUrl?: string;
  shippingOptions?: { shippingCost?: { value?: string } }[];
  seller?: { feedbackPercentage?: string; feedbackScore?: number };
};

export const ebayAdapter: AffiliateAdapter = {
  merchantName: "eBay",

  isConfigured() {
    return Boolean(
      process.env.EBAY_CLIENT_ID &&
        process.env.EBAY_CLIENT_SECRET &&
        process.env.EBAY_CAMPAIGN_ID
    );
  },

  async fetchOffers(query: string, country: CountryCode = "US"): Promise<RawOffer[]> {
    if (!this.isConfigured()) {
      console.warn("[ebayAdapter] not configured — mock mode, returning []");
      return [];
    }

    const token = await getEbayAccessToken();
    const marketplace = MARKETPLACE_BY_COUNTRY[country] ?? "EBAY_US";
    const url = `https://api.ebay.com/buy/browse/v1/item_summary/search?q=${encodeURIComponent(
      query
    )}&limit=6`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-EBAY-C-MARKETPLACE-ID": marketplace,
        "X-EBAY-C-ENDUSERCTX": `affiliateCampaignId=${process.env.EBAY_CAMPAIGN_ID}`,
      },
    });
    if (!res.ok) {
      throw new Error(`eBay Browse API failed (${res.status})`);
    }
    const json = (await res.json()) as { itemSummaries?: EbaySearchItem[] };
    const items = json.itemSummaries ?? [];

    return items
      .filter((it) => it.price?.value && it.itemWebUrl)
      .map((it) => {
        const price = Number(it.price!.value);
        const shipVal = Number(it.shippingOptions?.[0]?.shippingCost?.value ?? "0");
        const discountPct = it.marketingPrice?.discountPercentage
          ? Number(it.marketingPrice.discountPercentage)
          : undefined;
        return {
          externalId: it.itemId,
          title: it.title,
          imageUrl: it.image?.imageUrl,
          price,
          currency: it.price?.currency || "USD",
          country: country === "GB" || country === "DE" ? country : "US",
          discountPct,
          shipping: shipVal === 0 ? "Free" : `${shipVal} shipping`,
          inStock: true,
          productUrl: it.itemWebUrl!,
        };
      });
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
