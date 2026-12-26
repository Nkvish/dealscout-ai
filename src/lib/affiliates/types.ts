// Contract every affiliate adapter must implement. Keeping this stable is
// what lets the frontend stay unchanged as real APIs replace mock mode.

import { CountryCode } from "../countries";

export type RawOffer = {
  externalId: string;
  title?: string;
  brand?: string;
  modelNumber?: string;
  gtin?: string; // EAN / UPC / ISBN for cross-store matching
  category?: string;
  categorySlug?: string;
  imageUrl?: string;
  specs?: { group: string; attribute: string; value: string }[];
  price: number;
  currency: string;
  country?: CountryCode;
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
  fetchOffers(query: string, country?: CountryCode): Promise<RawOffer[]>;
  /** Turn a raw product URL into a tracked affiliate deep link. */
  buildDeepLink(productUrl: string, subId?: string): string;
}
