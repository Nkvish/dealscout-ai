// Contract every affiliate adapter must implement. Keeping this stable is
// what lets the frontend stay unchanged as real APIs replace mock mode.

export type RawOffer = {
  externalId: string;
  price: number;
  currency: string;
  discountPct?: number;
  shipping?: string;
  deliveryEstimate?: string;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
  productUrl: string; // pre-affiliate URL from the feed/API
};

export interface AffiliateAdapter {
  merchantName: string;
  /** True when required env vars are present; false falls back to mock mode. */
  isConfigured(): boolean;
  /** Fetch current offers for a product by merchant SKU/ASIN/search term. */
  fetchOffers(query: string): Promise<RawOffer[]>;
  /** Turn a raw product URL into a tracked affiliate deep link. */
  buildDeepLink(productUrl: string, subId?: string): string;
}
