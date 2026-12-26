import { ALL_CATEGORIES } from "@/lib/categories";
import { CountryCode, DEFAULT_COUNTRY } from "@/lib/countries";
import { RawOffer } from "@/lib/affiliates/types";

export type IncomingStoreOffer = RawOffer & {
  merchant: string;
  trackedUrl: string;
};

export type MatchedProductGroup = {
  matchKey: string;
  slug: string;
  title: string;
  brand: string;
  modelNumber?: string;
  category: string;
  categorySlug: string;
  imageUrl?: string;
  offers: IncomingStoreOffer[];
};

const STOP_WORDS = new Set([
  "the",
  "and",
  "with",
  "for",
  "pro",
  "new",
  "2025",
  "2026",
  "edition",
  "black",
  "white",
  "blue",
  "silver",
  "gold",
  "grey",
  "gray",
]);

function normalizeTokenText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
    .slice(0, 5)
    .join("-");
}

export function slugifyProduct(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function guessCategory(rawCategory?: string, title?: string): { name: string; slug: string } {
  const hay = `${rawCategory ?? ""} ${title ?? ""}`.toLowerCase();
  const rules: [RegExp, string][] = [
    [/phone|iphone|galaxy s|pixel|smartphone|mobile/i, "mobile-phones"],
    [/laptop|macbook|notebook|thinkpad|ultrabook/i, "laptops"],
    [/air fryer|espresso|cookware|blender|kettle|kitchen|toaster/i, "kitchen"],
    [/watch|fitness|treadmill|dumbbell|yoga|band/i, "fitness"],
    [/ps5|xbox|nintendo|gaming|controller|headset/i, "gaming"],
    [/purifier|vacuum|fridge|washer|fan|ac|appliance/i, "home-appliances"],
    [/stroller|baby|monitor|diaper|bottle/i, "baby-products"],
    [/dash cam|car|tire|automotive|bike rack/i, "automotive"],
    [/charger|adapter|power bank|luggage|travel/i, "travel-accessories"],
    [/smart home|alexa|echo|bulb|lock|thermostat/i, "smart-home"],
    [/skin|serum|dryer|grooming|beauty|trimmer/i, "beauty"],
    [/shoe|jacket|shirt|bag|fashion|sneaker/i, "fashion"],
  ];

  for (const [rx, slug] of rules) {
    if (rx.test(hay)) {
      const cat = ALL_CATEGORIES.find((c) => c.slug === slug);
      if (cat) return { name: cat.name, slug: cat.slug };
    }
  }
  return { name: "Electronics", slug: "electronics" };
}

/**
 * Computes a deterministic cross-store matching key:
 * 1. GTIN / EAN / UPC barcode (strongest)
 * 2. Normalized Brand + Model Number
 * 3. Normalized Brand + core Title tokens
 */
export function computeMatchKey(offer: IncomingStoreOffer): string {
  const gtin = offer.gtin?.replace(/\D/g, "");
  if (gtin && gtin.length >= 8) {
    return `gtin:${gtin}`;
  }

  const brand = (offer.brand || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const model = (offer.modelNumber || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (brand && model && model.length >= 3) {
    return `model:${brand}:${model}`;
  }

  const coreTitle = normalizeTokenText(offer.title || offer.externalId);
  return `title:${brand || "generic"}:${coreTitle || offer.externalId.toLowerCase()}`;
}

export function groupOffersIntoProducts(
  offers: IncomingStoreOffer[],
  defaultCountry: CountryCode = DEFAULT_COUNTRY
): MatchedProductGroup[] {
  const groups = new Map<string, MatchedProductGroup>();

  for (const offer of offers) {
    if (!offer.title || offer.price <= 0) continue;
    const key = computeMatchKey(offer);
    const existing = groups.get(key);

    if (existing) {
      // Avoid duplicate offers from the same merchant + country
      const dup = existing.offers.some(
        (o) =>
          o.merchant === offer.merchant &&
          (o.country ?? defaultCountry) === (offer.country ?? defaultCountry)
      );
      if (!dup) {
        existing.offers.push(offer);
      }
      if (!existing.imageUrl && offer.imageUrl) existing.imageUrl = offer.imageUrl;
      if (!existing.modelNumber && offer.modelNumber) existing.modelNumber = offer.modelNumber;
    } else {
      const cat = guessCategory(offer.category, offer.title);
      groups.set(key, {
        matchKey: key,
        slug: slugifyProduct(offer.title),
        title: offer.title,
        brand: offer.brand || "Featured",
        modelNumber: offer.modelNumber,
        category: cat.name,
        categorySlug: cat.slug,
        imageUrl: offer.imageUrl,
        offers: [offer],
      });
    }
  }

  return Array.from(groups.values());
}
