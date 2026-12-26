import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// Flipkart Affiliate API adapter. Requires FLIPKART_AFFILIATE_ID / FLIPKART_AFFILIATE_TOKEN.

type FlipkartProduct = {
  productBaseInfoV1?: {
    productId: string;
    title?: string;
    productBrand?: string;
    categoryPath?: string;
    imageUrls?: Record<string, string>;
    flipkartSellingPrice?: { amount?: number; currency?: string };
    flipkartSpecialPrice?: { amount?: number; currency?: string };
    discountPercentage?: number;
    inStock?: boolean;
    productUrl?: string;
  };
};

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

    const url = `https://affiliate-api.flipkart.net/affiliate/1.0/search.json?query=${encodeURIComponent(
      query
    )}&resultCount=6`;
    const res = await fetch(url, {
      headers: {
        "Fk-Affiliate-Id": process.env.FLIPKART_AFFILIATE_ID!,
        "Fk-Affiliate-Token": process.env.FLIPKART_AFFILIATE_TOKEN!,
      },
    });
    if (!res.ok) {
      throw new Error(`Flipkart API failed (${res.status})`);
    }
    const json = (await res.json()) as { products?: FlipkartProduct[] };
    const products = json.products ?? [];

    return products
      .filter((p) => p.productBaseInfoV1?.productUrl)
      .map((p) => {
        const info = p.productBaseInfoV1!;
        const priceObj = info.flipkartSpecialPrice ?? info.flipkartSellingPrice;
        return {
          externalId: info.productId,
          title: info.title,
          brand: info.productBrand,
          category: info.categoryPath?.split(">").pop()?.trim(),
          imageUrl: info.imageUrls?.["400x400"] ?? info.imageUrls?.["200x200"],
          price: priceObj?.amount ?? 0,
          currency: priceObj?.currency || "INR",
          country: "IN" as const,
          discountPct: info.discountPercentage,
          shipping: "Standard",
          inStock: Boolean(info.inStock),
          productUrl: info.productUrl!,
        };
      })
      .filter((o) => o.price > 0);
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
