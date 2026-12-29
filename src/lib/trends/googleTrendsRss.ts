import { CountryCode } from "@/lib/countries";

export type GoogleTrendItem = {
  keyword: string;
  approxTraffic: string;
  country: CountryCode;
  publishedAt?: string;
};

const GEO_BY_COUNTRY: Record<CountryCode, string> = {
  IN: "IN",
  SA: "SA",
  AE: "AE",
  US: "US",
  GB: "GB",
  DE: "DE",
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const escaped = tag.replace(":", "\\:");
  const match = block.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, "i"));
  return match ? decodeXmlEntities(match[1]) : "";
}

/**
 * Fetches official Google Trends daily trending RSS feed (no API key required).
 * Legal public RSS endpoint; fails safely to [] if unreachable offline.
 */
export async function fetchGoogleTrendsRss(
  country: CountryCode = "SA",
  limit = 15
): Promise<GoogleTrendItem[]> {
  const geo = GEO_BY_COUNTRY[country] ?? "US";
  const urls = [
    `https://trends.google.com/trending/rss?geo=${geo}`,
    `https://trends.google.com/trends/trendingsearches/daily/rss?geo=${geo}`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "DealScoutAI/1.0 (+https://dealscout.ai)" },
        signal: AbortSignal.timeout(3500),
        next: { revalidate: 3600 },
      });
      if (!res.ok) continue;
      const xml = await res.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
      if (itemMatches.length === 0) continue;

      const items: GoogleTrendItem[] = [];
      for (const block of itemMatches.slice(0, limit)) {
        const keyword = extractTag(block, "title");
        if (!keyword) continue;
        items.push({
          keyword,
          approxTraffic: extractTag(block, "ht:approx_traffic") || "Trending",
          country,
          publishedAt: extractTag(block, "pubDate") || undefined,
        });
      }
      if (items.length > 0) return items;
    } catch {
      // try fallback URL or return []
    }
  }

  return [];
}
