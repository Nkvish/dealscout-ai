import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";
import { Product } from "@/lib/types";
import { CountryCode, DEFAULT_COUNTRY } from "@/lib/countries";

export type TrendSourceId =
  | "google_trends"
  | "google_shopping"
  | "amazon_bestsellers"
  | "ebay_trending"
  | "flipkart_feed"
  | "social_signals"
  | "search_console"
  | "manual_keywords";

export type TrendPeriod = "24h" | "7d" | "30d";

export type TrendSourceInfo = {
  id: TrendSourceId;
  label: string;
  description: string;
  isConfigured: () => boolean;
};

export const TREND_SOURCES: TrendSourceInfo[] = [
  {
    id: "google_trends",
    label: "Google Trends",
    description: "Search-interest velocity across regional query volume",
    isConfigured: () => Boolean(process.env.GOOGLE_TRENDS_API_KEY),
  },
  {
    id: "google_shopping",
    label: "Google Shopping Trends",
    description: "Merchant feed & shopping demand signals",
    isConfigured: () => Boolean(process.env.GOOGLE_SHOPPING_API_KEY),
  },
  {
    id: "amazon_bestsellers",
    label: "Amazon Best Sellers",
    description: "Approved PA-API 5.0 best-seller rank feed",
    isConfigured: () => Boolean(process.env.AMAZON_ACCESS_KEY && process.env.AMAZON_PARTNER_TAG),
  },
  {
    id: "ebay_trending",
    label: "eBay Trending API",
    description: "Official eBay Browse/Merchandising trending feed",
    isConfigured: () => Boolean(process.env.EBAY_CLIENT_ID && process.env.EBAY_CAMPAIGN_ID),
  },
  {
    id: "flipkart_feed",
    label: "Flipkart Affiliate Feed",
    description: "Official Flipkart top-offers and category movers feed",
    isConfigured: () => Boolean(process.env.FLIPKART_AFFILIATE_ID && process.env.FLIPKART_AFFILIATE_TOKEN),
  },
  {
    id: "social_signals",
    label: "Social Trend Signals",
    description: "Approved social platform trend & creator API signals",
    isConfigured: () => Boolean(process.env.SOCIAL_TRENDS_API_KEY),
  },
  {
    id: "search_console",
    label: "Search Console & Site Search",
    description: "On-site search queries and organic query impressions",
    isConfigured: () => true,
  },
  {
    id: "manual_keywords",
    label: "Manual Curated Keywords",
    description: "Editor-configured seasonal and high-demand keywords",
    isConfigured: () => true,
  },
];

export type ManualTrendKeyword = {
  id: string;
  keyword: string;
  categorySlug: string;
  country: CountryCode;
  boostScore: number;
  createdAt: string;
};

export type TrendConfig = {
  defaultCountry: CountryCode;
  defaultCategory: string;
  defaultPeriod: TrendPeriod;
  enabledSources: TrendSourceId[];
  manualKeywords: ManualTrendKeyword[];
};

const TREND_CONFIG_FILE = "trend-config.local.json";

const DEFAULT_TREND_CONFIG: TrendConfig = {
  defaultCountry: DEFAULT_COUNTRY,
  defaultCategory: "all",
  defaultPeriod: "7d",
  enabledSources: TREND_SOURCES.map((s) => s.id),
  manualKeywords: [
    {
      id: "kw-1",
      keyword: "wireless earbuds",
      categorySlug: "electronics",
      country: "IN",
      boostScore: 12,
      createdAt: "2026-09-01T00:00:00.000Z",
    },
    {
      id: "kw-2",
      keyword: "air fryer",
      categorySlug: "kitchen",
      country: "IN",
      boostScore: 10,
      createdAt: "2026-09-01T00:00:00.000Z",
    },
    {
      id: "kw-3",
      keyword: "smartwatch",
      categorySlug: "fitness",
      country: "IN",
      boostScore: 9,
      createdAt: "2026-09-01T00:00:00.000Z",
    },
  ],
};

export async function readTrendConfig(): Promise<TrendConfig> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "trend_config" } });
      if (row && typeof row.value === "object" && row.value !== null) {
        const raw = row.value as Partial<TrendConfig>;
        return {
          ...DEFAULT_TREND_CONFIG,
          ...raw,
          enabledSources: raw.enabledSources ?? DEFAULT_TREND_CONFIG.enabledSources,
          manualKeywords: raw.manualKeywords ?? DEFAULT_TREND_CONFIG.manualKeywords,
        };
      }
    } catch {
      // fallback
    }
  }
  const raw = readLocalJson<Partial<TrendConfig>>(TREND_CONFIG_FILE, {});
  return {
    ...DEFAULT_TREND_CONFIG,
    ...raw,
    enabledSources: raw.enabledSources ?? DEFAULT_TREND_CONFIG.enabledSources,
    manualKeywords: raw.manualKeywords ?? DEFAULT_TREND_CONFIG.manualKeywords,
  };
}

export async function writeTrendConfig(config: TrendConfig): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "trend_config" },
        update: { value: config as unknown as object },
        create: { key: "trend_config", value: config as unknown as object },
      });
      return;
    } catch {
      // fallback
    }
  }
  writeLocalJson(TREND_CONFIG_FILE, config);
}

export function productTrendSources(product: Product, config: TrendConfig): TrendSourceId[] {
  if (product.trendSources && product.trendSources.length > 0) {
    return product.trendSources as TrendSourceId[];
  }
  const sources: TrendSourceId[] = ["google_trends"];
  const merchants = new Set(product.offers.map((o) => o.merchant));
  if (merchants.has("Amazon")) sources.push("amazon_bestsellers");
  if (merchants.has("Flipkart")) sources.push("flipkart_feed");
  if (merchants.has("eBay")) sources.push("ebay_trending");
  if (product.trendScore >= 75) sources.push("google_shopping", "social_signals");
  if (product.trendScore >= 60) sources.push("search_console");

  const titleLower = product.title.toLowerCase();
  if (config.manualKeywords.some((k) => titleLower.includes(k.keyword.toLowerCase()))) {
    sources.push("manual_keywords");
  }
  return sources;
}

export function scoreForPeriod(
  product: Product,
  period: TrendPeriod,
  country: CountryCode,
  config: TrendConfig
): number {
  let base = product.trendScore;
  const titleLower = product.title.toLowerCase();
  for (const kw of config.manualKeywords) {
    if (
      (kw.country === country || kw.categorySlug === product.categorySlug) &&
      titleLower.includes(kw.keyword.toLowerCase())
    ) {
      base = Math.min(100, base + kw.boostScore);
    }
  }
  const hash = product.slug.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  if (period === "24h") return Math.min(100, Math.max(10, base + ((hash % 11) - 5)));
  if (period === "30d") return Math.min(100, Math.max(10, base + ((hash % 7) - 3)));
  return base;
}
