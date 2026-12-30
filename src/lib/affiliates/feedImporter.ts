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
  { env: "FEED_URL_ALIEXPRESS", merchant: "AliExpress", country: "SA", currency: "SAR" },
  { env: "FEED_URL_IHERB", merchant: "iHerb", country: "SA", currency: "SAR" },
  { env: "FEED_URL_CANON", merchant: "Canon", country: "SA", currency: "SAR" },
  { env: "FEED_URL_REEBOK", merchant: "Reebok", country: "SA", currency: "SAR" },
  { env: "FEED_URL_ALIBABA", merchant: "Alibaba", country: "SA", currency: "SAR" },
];

const COUNTRY_BY_CURRENCY: Record<string, CountryCode> = {
  INR: "IN",
  SAR: "SA",
  AED: "AE",
  USD: "US",
  GBP: "GB",
  EUR: "DE",
};

export function getConfiguredFeedSources(): AffiliateFeedSource[] {
  const sources: AffiliateFeedSource[] = [];

  for (const entry of ENV_FEED_MAP) {
    const raw = process.env[entry.env]?.trim();
    if (raw) {
      // Allow multiple space/newline-separated URLs in a single FEED_URL_* env var
      const urls = raw.split(/\s+/).filter((u) => /^https?:\/\//i.test(u));
      for (const url of urls) {
        sources.push({
          merchant: entry.merchant,
          url,
          country: entry.country,
          currency: entry.currency,
        });
      }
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
              country: item.country || "SA",
              currency: item.currency || "SAR",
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

function parseCsvLine(line: string, delimiter: string): string[] {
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
    } else if (ch === delimiter && !inQuotes) {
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
  const headerLine = lines[0];
  const delimiter =
    (headerLine.match(/;/g)?.length ?? 0) > (headerLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const headers = parseCsvLine(headerLine, delimiter).map((h) => h.toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i], delimiter);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? "";
    });
    rows.push(row);
  }
  return rows;
}

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseXmlOffers(text: string, limit: number): Record<string, string>[] {
  // Build YML <category id="...">Name</category> map if present
  const categoryMap = new Map<string, string>();
  for (const cm of text.matchAll(/<category\s+[^>]*id=["']([^"']+)["'][^>]*>([\s\S]*?)<\/category>/gi)) {
    categoryMap.set(cm[1], decodeXml(cm[2]));
  }

  const blocks =
    text.match(/<offer\b[^>]*>[\s\S]*?<\/offer>/gi) ??
    text.match(/<entry\b[^>]*>[\s\S]*?<\/entry>/gi) ??
    text.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) ??
    [];

  const rows: Record<string, string>[] = [];
  for (const block of blocks.slice(0, limit)) {
    const row: Record<string, string> = {};
    const idMatch = block.match(/<(?:offer|entry|item)[^>]*\bid=["']([^"']+)["']/i);
    if (idMatch) row.id = idMatch[1];

    const availableMatch = block.match(/available=["']([^"']+)["']/i);
    if (availableMatch) row.in_stock = availableMatch[1];

    // Strip outer <offer>/<entry>/<item> wrapper so matchAll captures the child tags inside
    const inner = block
      .replace(/^<(?:offer|entry|item)\b[^>]*>/i, "")
      .replace(/<\/(?:offer|entry|item)>\s*$/i, "");

    const tagMatches = inner.matchAll(/<([a-zA-Z0-9_:-]+)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g);
    for (const m of tagMatches) {
      const key = m[1].toLowerCase().replace(/^g:/, "");
      if (!row[key]) row[key] = decodeXml(m[2]);
    }

    if (!row.category_name && row.categoryid && categoryMap.has(row.categoryid)) {
      row.category_name = categoryMap.get(row.categoryid)!;
    }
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

  const inlineCurrency = rawPrice?.match(/\b([A-Z]{3})\b/)?.[1];
  const currency = pick(item, ["currency", "currencyid"]) || inlineCurrency || source.currency;
  const resolvedCountry = COUNTRY_BY_CURRENCY[currency.toUpperCase()] ?? source.country;

  const oldPriceRaw = pick(item, ["oldprice", "old_price", "mrp", "original_price", "list_price"]);
  const oldPrice = oldPriceRaw ? Number(oldPriceRaw.replace(/[^0-9.]/g, "")) : NaN;
  const discountPct =
    Number.isFinite(oldPrice) && oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : undefined;

  const stockRaw = pick(item, ["in_stock", "inStock", "availability", "stock", "available"]);
  const inStock = stockRaw
    ? !/out|false|0|unavailable/i.test(stockRaw)
    : true;

  const ratingRaw = pick(item, ["rating", "avg_rating", "stars"]);
  const reviewRaw = pick(item, ["review_count", "reviews", "reviewCount"]);

  return {
    externalId: pick(item, ["id", "sku", "external_id", "offer_id"]) || `${source.merchant}-${title.slice(0, 24)}`,
    title,
    brand: pick(item, ["brand", "vendor", "manufacturer"]) || source.merchant,
    modelNumber: pick(item, ["model", "model_number", "mpn", "sku"]),
    gtin: pick(item, ["gtin", "ean", "upc", "barcode"]),
    category: pick(item, ["category_name", "product_type", "category", "categoryid"]),
    imageUrl: pick(item, ["image_url", "image", "picture", "image_link", "thumbnail", "imageUrl"]),
    price,
    currency,
    country: resolvedCountry,
    discountPct,
    shipping: pick(item, ["shipping", "shipping_info"]) || "Standard",
    deliveryEstimate: pick(item, ["delivery_estimate", "delivery"]) || undefined,
    inStock,
    rating: ratingRaw ? Number(ratingRaw) || undefined : undefined,
    reviewCount: reviewRaw ? Number(reviewRaw) || undefined : undefined,
    productUrl: url,
  };
}

async function readFeedPrefix(res: Response, maxBytes = 2_500_000, targetBlocks = 120): Promise<string> {
  if (!res.body) return res.text();
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let byteCount = 0;

  try {
    while (byteCount < maxBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      byteCount += value.byteLength;
      text += decoder.decode(value, { stream: true });

      const closingTags = text.match(/<\/(?:offer|entry|item)>/gi)?.length ?? 0;
      if (closingTags >= targetBlocks) {
        break;
      }
    }
    text += decoder.decode();
  } catch {
    // Keep partial XML/CSV chunks already buffered if the stream aborts on timeout
  } finally {
    await reader.cancel().catch(() => {});
  }
  return text;
}

/**
 * Streams and parses CSV (comma or semicolon), JSON, or XML/YML/Atom product feeds
 * (Admitad, Impact, ArabClicks, CJ, Awin, etc.) without timing out on huge catalogs.
 */
export async function fetchFeedOffers(
  source: AffiliateFeedSource,
  queryFilter?: string,
  limit = 10
): Promise<RawOffer[]> {
  try {
    const res = await fetch(source.url, {
      headers: { Accept: "application/json, text/csv, application/xml, text/xml, text/plain" },
      signal: AbortSignal.timeout(9000),
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[feedImporter] ${source.merchant} feed HTTP ${res.status}`);
      return [];
    }

    const contentType = res.headers.get("content-type") || "";
    const text = await readFeedPrefix(res, 450_000, Math.max(limit + 3, 10));
    const trimmed = text.trimStart();
    let records: Record<string, unknown>[] = [];

    if (contentType.includes("json") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
      const parsed = JSON.parse(text) as unknown;
      if (Array.isArray(parsed)) {
        records = parsed as Record<string, unknown>[];
      } else if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        const arr = obj.products ?? obj.items ?? obj.offers ?? obj.data ?? [];
        if (Array.isArray(arr)) records = arr as Record<string, unknown>[];
      }
    } else if (contentType.includes("xml") || trimmed.startsWith("<")) {
      records = parseXmlOffers(text, limit * 2);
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
