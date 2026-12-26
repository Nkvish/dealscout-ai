import { CountryCode } from "@/lib/countries";
import { RawOffer } from "./types";

export type AffiliateFeedSource = {
  merchant: string;
  url: string;
  country: CountryCode;
  currency: string;
};

const ENV_FEED_MAP: { env: string; merchant: string; country: CountryCode; currency: string }[] = [
  { env: "FEED_URL_NOON", merchant: "noon", country: "SA", currency: "SAR" },
  { env: "FEED_URL_NOON_AE", merchant: "noon", country: "AE", currency: "AED" },
  { env: "FEED_URL_EXTRA", merchant: "Extra", country: "SA", currency: "SAR" },
  { env: "FEED_URL_JARIR", merchant: "Jarir", country: "SA", currency: "SAR" },
  { env: "FEED_URL_SHARAFDG", merchant: "Sharaf DG", country: "AE", currency: "AED" },
  { env: "FEED_URL_FLIPKART", merchant: "Flipkart", country: "IN", currency: "INR" },
  { env: "FEED_URL_MYNTRA", merchant: "Myntra", country: "IN", currency: "INR" },
  { env: "FEED_URL_CROMA", merchant: "Croma", country: "IN", currency: "INR" },
  { env: "FEED_URL_RELIANCE_DIGITAL", merchant: "Reliance Digital", country: "IN", currency: "INR" },
  { env: "FEED_URL_SNAPDEAL", merchant: "Snapdeal", country: "IN", currency: "INR" },
  { env: "FEED_URL_WALMART", merchant: "Walmart", country: "US", currency: "USD" },
];

export function getConfiguredFeedSources(): AffiliateFeedSource[] {
  const sources: AffiliateFeedSource[] = [];

  for (const entry of ENV_FEED_MAP) {
    const url = process.env[entry.env]?.trim();
    if (url) {
      sources.push({
        merchant: entry.merchant,
        url,
        country: entry.country,
        currency: entry.currency,
      });
    }
  }

  const rawJson = process.env.AFFILIATE_FEEDS_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as AffiliateFeedSource[];
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item?.merchant && item?.url) {
            sources.push({
              merchant: item.merchant,
              url: item.url,
              country: item.country || "IN",
              currency: item.currency || "INR",
            });
          }
        }
      }
    } catch {
      console.warn("[feedImporter] Invalid AFFILIATE_FEEDS_JSON");
    }
  }

  return sources;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseCsvRows(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? "";
    });
    rows.push(row);
  }
  return rows;
}

function pick(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    const val = obj[k] ?? obj[k.toLowerCase()];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number") return String(val);
  }
  return undefined;
}

function normalizeFeedItem(
  item: Record<string, unknown>,
  source: AffiliateFeedSource
): RawOffer | null {
  const title = pick(item, ["title", "name", "product_name", "productName", "offer_name"]);
  const rawPrice = pick(item, ["price", "sale_price", "current_price", "final_price", "amount"]);
  const url = pick(item, [
    "affiliate_url",
    "affiliateUrl",
    "deep_link",
    "tracking_url",
    "url",
    "link",
    "product_url",
  ]);

  const price = rawPrice ? Number(rawPrice.replace(/[^0-9.]/g, "")) : NaN;
  if (!title || !url || !Number.isFinite(price) || price <= 0) return null;

  const oldPriceRaw = pick(item, ["old_price", "mrp", "original_price", "list_price"]);
  const oldPrice = oldPriceRaw ? Number(oldPriceRaw.replace(/[^0-9.]/g, "")) : NaN;
  const discountPct =
    Number.isFinite(oldPrice) && oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : undefined;

  const stockRaw = pick(item, ["in_stock", "inStock", "availability", "stock"]);
  const inStock = stockRaw
    ? !/out|false|0|unavailable/i.test(stockRaw)
    : true;

  const ratingRaw = pick(item, ["rating", "avg_rating", "stars"]);
  const reviewRaw = pick(item, ["review_count", "reviews", "reviewCount"]);

  return {
    externalId: pick(item, ["id", "sku", "external_id", "offer_id"]) || `${source.merchant}-${title.slice(0, 24)}`,
    title,
    brand: pick(item, ["brand", "manufacturer", "vendor"]) || "Generic",
    modelNumber: pick(item, ["model", "model_number", "mpn", "sku"]),
    gtin: pick(item, ["gtin", "ean", "upc", "barcode"]),
    category: pick(item, ["category", "category_name"]),
    imageUrl: pick(item, ["image_url", "image", "picture", "thumbnail", "imageUrl"]),
    price,
    currency: pick(item, ["currency"]) || source.currency,
    country: source.country,
    discountPct,
    shipping: pick(item, ["shipping", "shipping_info"]) || "Standard",
    deliveryEstimate: pick(item, ["delivery_estimate", "delivery"]) || undefined,
    inStock,
    rating: ratingRaw ? Number(ratingRaw) || undefined : undefined,
    reviewCount: reviewRaw ? Number(reviewRaw) || undefined : undefined,
    productUrl: url,
  };
}

/**
 * Downloads and parses a CSV or JSON product feed (Admitad, Impact, ArabClicks, CJ, Awin, etc.).
 */
export async function fetchFeedOffers(
  source: AffiliateFeedSource,
  queryFilter?: string,
  limit = 100
): Promise<RawOffer[]> {
  try {
    const res = await fetch(source.url, {
      headers: { Accept: "application/json, text/csv, text/plain" },
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[feedImporter] ${source.merchant} feed HTTP ${res.status}`);
      return [];
    }

    const contentType = res.headers.get("content-type") || "";
    const text = await res.text();
    let records: Record<string, unknown>[] = [];

    if (contentType.includes("json") || text.trimStart().startsWith("[") || text.trimStart().startsWith("{")) {
      const parsed = JSON.parse(text) as unknown;
      if (Array.isArray(parsed)) {
        records = parsed as Record<string, unknown>[];
      } else if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        const arr = obj.products ?? obj.items ?? obj.offers ?? obj.data ?? [];
        if (Array.isArray(arr)) records = arr as Record<string, unknown>[];
      }
    } else {
      records = parseCsvRows(text);
    }

    const q = queryFilter?.trim().toLowerCase();
    const offers: RawOffer[] = [];
    for (const rec of records) {
      const offer = normalizeFeedItem(rec, source);
      if (!offer) continue;
      if (q && !(offer.title?.toLowerCase().includes(q) || offer.brand?.toLowerCase().includes(q))) {
        continue;
      }
      offers.push(offer);
      if (offers.length >= limit) break;
    }
    return offers;
  } catch (err) {
    console.warn(`[feedImporter] failed for ${source.merchant}:`, err);
    return [];
  }
}
