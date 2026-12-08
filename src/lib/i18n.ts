// Language-ready string dictionary. Centralizing UI labels here lets the
// storefront switch locales cleanly without touching component markup.
export type LocaleCode = "en";

const EN_STRINGS = {
  siteName: "DealScout AI",
  tagline: "Find the deal, skip the guesswork.",
  affiliateDisclosureShort:
    "We may earn a commission when you buy through links on this site, at no extra cost to you.",
  priceChangeNotice:
    "Prices and availability may change. Please confirm the final price on the seller’s website.",
  aiLabel: "AI-generated summary from verified product data",
  viewDeal: "View deal",
  inStock: "In stock",
  outOfStock: "Out of stock",
  trendingNow: "Trending now",
  bestDealsToday: "Best deals today",
  priceDropped: "Recently price-dropped",
  topRated: "Top-rated products",
  buyingGuides: "Latest buying guides",
  popularComparisons: "Popular comparisons",
  popularCategories: "Popular categories",
  recentlyViewed: "Recently viewed",
  sponsoredBadge: "Sponsored",
} as const;

export type UiDictionary = typeof EN_STRINGS;

const DICTIONARIES: Record<LocaleCode, UiDictionary> = {
  en: EN_STRINGS,
};

export function getDictionary(locale: LocaleCode = "en"): UiDictionary {
  return DICTIONARIES[locale] ?? EN_STRINGS;
}
