import { createHash } from "crypto";
import { AffiliateAdapter, RawOffer } from "./types";
import { appendTracking } from "./utm";

// AliExpress Affiliate (Portals) adapter.

type AliProduct = {
  product_id: number;
  product_title?: string;
  product_main_image_url?: string;
  target_sale_price?: string;
  target_sale_price_currency?: string;
  discount?: string;
  evaluate_rate?: string;
  promotion_link?: string;
  product_detail_url?: string;
};

export const aliexpressAdapter: AffiliateAdapter = {
  merchantName: "AliExpress",

  isConfigured() {
    return Boolean(
      process.env.FEED_URL_ALIEXPRESS ||
        (process.env.ALIEXPRESS_APP_KEY &&
          process.env.ALIEXPRESS_APP_SECRET &&
          process.env.ALIEXPRESS_TRACKING_ID)
    );
  },

  async fetchOffers(query: string): Promise<RawOffer[]> {
    if (
      !(
        process.env.ALIEXPRESS_APP_KEY &&
        process.env.ALIEXPRESS_APP_SECRET &&
        process.env.ALIEXPRESS_TRACKING_ID
      )
    ) {
      return [];
    }

    const appKey = process.env.ALIEXPRESS_APP_KEY!;
    const secret = process.env.ALIEXPRESS_APP_SECRET!;
    const params: Record<string, string> = {
      app_key: appKey,
      method: "aliexpress.affiliate.product.query",
      sign_method: "md5",
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      format: "json",
      v: "2.0",
      keywords: query,
      page_size: "6",
      tracking_id: process.env.ALIEXPRESS_TRACKING_ID!,
    };

    const sorted = Object.keys(params)
      .sort()
      .map((k) => `${k}${params[k]}`)
      .join("");
    params.sign = createHash("md5")
      .update(`${secret}${sorted}${secret}`, "utf8")
      .digest("hex")
      .toUpperCase();

    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`https://api-sg.aliexpress.com/sync?${qs}`);
    if (!res.ok) {
      throw new Error(`AliExpress API failed (${res.status})`);
    }
    const json = (await res.json()) as {
      aliexpress_affiliate_product_query_response?: {
        resp_result?: { result?: { products?: { product?: AliProduct[] } } };
      };
    };
    const items =
      json.aliexpress_affiliate_product_query_response?.resp_result?.result?.products?.product ?? [];

    return items
      .filter((it) => it.target_sale_price && (it.promotion_link || it.product_detail_url))
      .map((it) => ({
        externalId: String(it.product_id),
        title: it.product_title,
        imageUrl: it.product_main_image_url,
        price: Number(it.target_sale_price),
        currency: it.target_sale_price_currency || "USD",
        country: "DE" as const,
        discountPct: it.discount ? Number(it.discount.replace(/[^0-9.]/g, "")) || undefined : undefined,
        shipping: "Standard",
        inStock: true,
        productUrl: it.promotion_link || it.product_detail_url!,
      }));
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
