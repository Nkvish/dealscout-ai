export type Offer = {
  id: string;
  merchant: string;
  merchantLogo: string;
  price: number;
  currency: string;
  discountPct?: number;
  shipping: string;
  deliveryEstimate?: string;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
  affiliateUrl: string; // includes mock tracking params
  lastUpdated: string;
};

export type PricePoint = { date: string; price: number };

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
  aiSummary: string;
  aiDescription: string;
  pros: string[];
  cons: string[];
  bestFor: string;
  avoidIf: string;
  faqs: { q: string; a: string }[];
  offers: Offer[];
  priceHistory: PricePoint[];
  trendScore: number; // 0-100, drives "Trending Now"
};
