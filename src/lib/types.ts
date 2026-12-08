import { CountryCode } from "./countries";

export type PricePoint = { date: string; price: number };

// Price history lives on the Offer, not the Product — a price drop on
// noon.com Saudi is a different fact from a price drop on Amazon US, even
// for the same physical product. Reviews/ratings are already per-offer for
// the same reason: they reflect that specific store's listing, not a
// blended "product-level" number.
export type Offer = {
  id: string;
  merchant: string;
  merchantLogo: string;
  price: number;
  currency: string;
  country: CountryCode;
  discountPct?: number;
  shipping: string;
  deliveryEstimate?: string;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
  affiliateUrl: string; // includes mock tracking params
  lastUpdated: string;
  priceHistory: PricePoint[];
};

export type ProductStatus = "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED";

// Verified attributes only — title/brand/model/category/specs. Editorial
// content (description, pros/cons, FAQ) is generated on demand from these
// via src/lib/ai/generateProductContent.ts rather than hand-written per
// product, so adding a new product only requires the facts, not prose.
export type Product = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  modelNumber?: string;
  category: string;
  categorySlug: string;
  images: string[];
  specs: { group: string; attribute: string; value: string }[];
  offers: Offer[];
  trendScore: number; // 0-100, drives "Trending Now"
  trendSources?: string[];
  isSponsored?: boolean;
  status?: ProductStatus;
};
