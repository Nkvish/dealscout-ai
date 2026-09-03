import { Product, Offer, PricePoint } from "./types";
import { CountryCode } from "./countries";

// ---------- Helpers to keep the catalog below compact ----------
// Real product data would come from affiliate feeds (src/lib/affiliates/);
// until credentials are configured, this file is the mock-mode source of
// truth. Editorial content (description, pros/cons, FAQ) is generated on
// demand from `specs` via src/lib/ai/ — not hand-written per product.

let offerCounter = 0;
function nextOfferId() {
  offerCounter += 1;
  return `o${offerCounter}`;
}

// Amazon operates a different domain per country — a real gap in the
// earlier version of this file, which pointed every "Amazon" offer at
// amazon.in regardless of the offer's actual country.
const AMAZON_DOMAIN_BY_COUNTRY: Record<CountryCode, string> = {
  IN: "amazon.in",
  US: "amazon.com",
  GB: "amazon.co.uk",
  DE: "amazon.de",
  AE: "amazon.ae",
  SA: "amazon.sa",
};

// These link to each retailer's real, working SEARCH results page for the
// product name — not a fake product-detail URL with an invented SKU. A
// fabricated ASIN/SKU always 404s on the real site, which is what was
// happening before this fix. Once real affiliate credentials are
// connected (src/lib/affiliates/), the adapters' buildDeepLink() replaces
// these with a real tracked product-detail deep link from the actual
// feed — this is specifically the mock-mode fallback.
const MERCHANT_SEARCH_PATTERNS: Record<string, (query: string, country: CountryCode) => string> = {
  Amazon: (q, country) => `https://www.${AMAZON_DOMAIN_BY_COUNTRY[country]}/s?k=${encodeURIComponent(q)}&tag=dealscoutai-21`,
  Flipkart: (q) => `https://www.flipkart.com/search?q=${encodeURIComponent(q)}&affid=dealscoutai`,
  eBay: (q) => `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(q)}&campid=dealscoutai`,
  Walmart: (q) => `https://www.walmart.com/search?q=${encodeURIComponent(q)}&affp1=dealscoutai`,
  AliExpress: (q) => `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(q)}&aff_trace_key=dealscoutai`,
  Myntra: (q) => `https://www.myntra.com/${encodeURIComponent(q.toLowerCase().replace(/\s+/g, "-"))}`,
  Croma: (q) => `https://www.croma.com/searchB?q=${encodeURIComponent(q)}%3Arelevance&utm_source=dealscoutai`,
  "Reliance Digital": (q) => `https://www.reliancedigital.in/search?q=${encodeURIComponent(q)}%3Arelevance&utm_source=dealscoutai`,
  Snapdeal: (q) => `https://www.snapdeal.com/search?keyword=${encodeURIComponent(q)}&utm_source=dealscoutai`,
  noon: (q, country) => `https://www.noon.com/${country === "SA" ? "saudi-en" : "uae-en"}/search/?q=${encodeURIComponent(q)}&utm_source=dealscoutai`,
  "Sharaf DG": (q) => `https://www.sharafdg.com/uae/en/catalogsearch/result/?q=${encodeURIComponent(q)}`,
  Extra: (q) => `https://www.extra.com/en-sa/search?q=${encodeURIComponent(q)}`,
  Jarir: (q) => `https://www.jarir.com/sa-en/catalogsearch/result/?q=${encodeURIComponent(q)}`,
};

const CURRENCY_BY_COUNTRY: Record<CountryCode, string> = {
  IN: "INR",
  AE: "AED",
  SA: "SAR",
  US: "USD",
  GB: "GBP",
  DE: "EUR",
};

// Auto-generates a plausible 4-point declining price history ending at a
// given offer's current price — one independent history per offer, since
// noon.com Saudi's price trend has nothing to do with Amazon US's.
function genPriceHistory(currentPrice: number): PricePoint[] {
  const now = new Date();
  const points = [0.18, 0.1, 0.04, 0].map((pctAbove, i) => {
    const daysAgo = (3 - i) * 20;
    const date = new Date(now.getTime() - daysAgo * 86400000).toISOString().slice(0, 10);
    return { date, price: Math.round(currentPrice * (1 + pctAbove)) };
  });
  points[points.length - 1].price = currentPrice;
  return points;
}

type OfferSpec = {
  merchant: keyof typeof MERCHANT_SEARCH_PATTERNS;
  sku: string; // kept for reference — what a real ASIN/SKU would look like once credentialed
  price: number;
  country?: CountryCode;
  discountPct?: number;
  shipping?: string;
  deliveryEstimate?: string;
  inStock?: boolean;
  rating?: number;
  reviewCount?: number;
};

function makeOffer(spec: OfferSpec, productTitle: string): Offer {
  const country = spec.country ?? "IN";
  return {
    id: nextOfferId(),
    merchant: spec.merchant,
    merchantLogo: spec.merchant.toLowerCase().replace(/\s+/g, "-"),
    price: spec.price,
    currency: CURRENCY_BY_COUNTRY[country],
    country,
    discountPct: spec.discountPct,
    shipping: spec.shipping ?? "Free",
    deliveryEstimate: spec.deliveryEstimate ?? "2-3 days",
    inStock: spec.inStock ?? true,
    rating: spec.rating,
    reviewCount: spec.reviewCount,
    affiliateUrl: MERCHANT_SEARCH_PATTERNS[spec.merchant](productTitle, country),
    lastUpdated: new Date().toISOString(),
    priceHistory: genPriceHistory(spec.price),
  };
}

type ProductSpec = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  modelNumber?: string;
  category: string;
  categorySlug: string;
  image: string;
  specs: { group: string; attribute: string; value: string }[];
  offers: OfferSpec[];
  trendScore: number;
};

function mk(spec: ProductSpec): Product {
  return {
    id: spec.id,
    slug: spec.slug,
    title: spec.title,
    brand: spec.brand,
    modelNumber: spec.modelNumber,
    category: spec.category,
    categorySlug: spec.categorySlug,
    images: [spec.image],
    specs: spec.specs,
    offers: spec.offers.map((o) => makeOffer(o, spec.title)),
    trendScore: spec.trendScore,
  };
}

// Every product gets a reliable, labeled placeholder instead of a guessed
// stock-photo URL — the earlier version hand-picked Unsplash photo IDs
// that couldn't be verified from this environment's network, and at least
// one was broken in production. placehold.co is a stable, actively
// maintained service (no guessing required) and, since these are
// fictional mock brands to begin with, an honestly-labeled placeholder is
// more appropriate than a real stock photo pretending to depict a product
// that doesn't exist. Swap for real product photography once affiliate
// feeds are connected.
function ph(label: string): string {
  return `https://placehold.co/800x800/EEECE5/10182B/png?font=roboto&text=${encodeURIComponent(label)}`;
}

export const mockProducts: Product[] = [
  mk({
    id: "p1", slug: "aurawave-pro-earbuds", title: "AuraWave Pro Wireless Earbuds", brand: "AuraWave",
    modelNumber: "AW-EB-200", category: "Electronics", categorySlug: "electronics", image: ph("AuraWave Pro Wireless Earbuds"),
    specs: [
      { group: "Audio", attribute: "Driver size", value: "11mm dynamic" },
      { group: "Battery", attribute: "Playback (earbuds)", value: "8 hours" },
      { group: "Battery", attribute: "Playback (with case)", value: "32 hours" },
      { group: "Connectivity", attribute: "Bluetooth", value: "5.3" },
      { group: "Build", attribute: "Water resistance", value: "IPX5" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKAW200", price: 2499, discountPct: 28, rating: 4.3, reviewCount: 12840 },
      { merchant: "Flipkart", sku: "aw200", price: 2599, discountPct: 24, rating: 4.2, reviewCount: 8420 },
      { merchant: "Amazon", sku: "B0MOCKAW200US", price: 34, country: "US", discountPct: 15, rating: 4.3, reviewCount: 12840 },
      { merchant: "Amazon", sku: "B0MOCKAW200AE", price: 129, country: "AE", discountPct: 20, rating: 4.3, reviewCount: 12840 },
      { merchant: "noon", sku: "aw200-ae", price: 125, country: "AE", discountPct: 22, rating: 4.2, reviewCount: 3110 },
      { merchant: "noon", sku: "aw200-sa", price: 135, country: "SA", discountPct: 20, rating: 4.3, reviewCount: 2870 },
      { merchant: "Amazon", sku: "B0MOCKAW200SA", price: 139, country: "SA", discountPct: 17, rating: 4.3, reviewCount: 5210 },
      { merchant: "Extra", sku: "aw200", price: 142, country: "SA", discountPct: 15, rating: 4.1, reviewCount: 640 },
    ],
    trendScore: 87,
  }),
  mk({
    id: "p2", slug: "nimbus-air-13-laptop", title: "Nimbus Air 13 Ultrabook", brand: "Nimbus",
    modelNumber: "NM-A13-2026", category: "Laptops", categorySlug: "laptops", image: ph("Nimbus Air 13 Ultrabook"),
    specs: [
      { group: "Display", attribute: "Screen", value: "13.3\" 2.8K OLED" },
      { group: "Performance", attribute: "Processor", value: "Latest-gen ARM, 8-core" },
      { group: "Performance", attribute: "RAM", value: "16GB" },
      { group: "Storage", attribute: "SSD", value: "512GB NVMe" },
      { group: "Battery", attribute: "Rated life", value: "18 hours" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKNMA13", price: 74999, discountPct: 12, rating: 4.5, reviewCount: 3210 },
      { merchant: "Flipkart", sku: "nma13", price: 76499, discountPct: 10, rating: 4.4, reviewCount: 1890 },
      { merchant: "Croma", sku: "nma13", price: 75999, discountPct: 11, rating: 4.4, reviewCount: 540 },
      { merchant: "Amazon", sku: "B0MOCKNMA13US", price: 899, country: "US", discountPct: 10, rating: 4.5, reviewCount: 3210 },
      { merchant: "Amazon", sku: "B0MOCKNMA13GB", price: 749, country: "GB", discountPct: 8, rating: 4.5, reviewCount: 3210 },
      { merchant: "Jarir", sku: "nma13", price: 3299, country: "SA", discountPct: 9, rating: 4.4, reviewCount: 410 },
      { merchant: "noon", sku: "nma13-sa", price: 3349, country: "SA", discountPct: 8, rating: 4.3, reviewCount: 260 },
    ],
    trendScore: 74,
  }),
  mk({
    id: "p3", slug: "kettlebell-pro-16kg", title: "IronCore Pro Kettlebell 16kg", brand: "IronCore",
    category: "Fitness", categorySlug: "fitness", image: ph("IronCore Pro Kettlebell 16kg"),
    specs: [
      { group: "Build", attribute: "Material", value: "Powder-coated cast iron" },
      { group: "Build", attribute: "Weight", value: "16kg" },
      { group: "Design", attribute: "Handle", value: "Wide, textured grip" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKIC16", price: 1899, discountPct: 15, rating: 4.6, reviewCount: 640 }],
    trendScore: 61,
  }),
  mk({
    id: "p4", slug: "pulsar-x200-5g", title: "Pulsar X200 5G Smartphone", brand: "Pulsar",
    modelNumber: "PX-200", category: "Mobile phones", categorySlug: "mobile-phones", image: ph("Pulsar X200 5G Smartphone"),
    specs: [
      { group: "Display", attribute: "Screen", value: "6.7\" AMOLED, 120Hz" },
      { group: "Performance", attribute: "Chipset", value: "Octa-core 5G" },
      { group: "Camera", attribute: "Rear camera", value: "50MP + 8MP + 2MP" },
      { group: "Battery", attribute: "Capacity", value: "5000mAh, 67W fast charging" },
      { group: "Storage", attribute: "Storage", value: "256GB, expandable" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKPX200", price: 24999, discountPct: 18, rating: 4.4, reviewCount: 9820 },
      { merchant: "Flipkart", sku: "px200", price: 25499, discountPct: 16, rating: 4.3, reviewCount: 7110 },
      { merchant: "Amazon", sku: "B0MOCKPX200AE", price: 999, country: "AE", discountPct: 15, rating: 4.4, reviewCount: 9820 },
      { merchant: "noon", sku: "px200-sa", price: 1099, country: "SA", discountPct: 14, rating: 4.3, reviewCount: 1340 },
      { merchant: "Extra", sku: "px200", price: 1129, country: "SA", discountPct: 12, rating: 4.2, reviewCount: 480 },
    ],
    trendScore: 91,
  }),
  mk({
    id: "p5", slug: "zenith-note-12-pro", title: "Zenith Note 12 Pro", brand: "Zenith",
    modelNumber: "ZN-12P", category: "Mobile phones", categorySlug: "mobile-phones", image: ph("Zenith Note 12 Pro"),
    specs: [
      { group: "Display", attribute: "Screen", value: "6.5\" OLED, 90Hz" },
      { group: "Camera", attribute: "Rear camera", value: "108MP main sensor" },
      { group: "Battery", attribute: "Capacity", value: "4600mAh" },
      { group: "Storage", attribute: "Storage", value: "128GB" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKZN12", price: 18999, discountPct: 10, rating: 4.1, reviewCount: 4310 },
      { merchant: "Snapdeal", sku: "zn12", price: 18499, discountPct: 12, rating: 4.0, reviewCount: 980 },
    ],
    trendScore: 58,
  }),
  mk({
    id: "p6", slug: "pixelview-27-4k-monitor", title: "PixelView 27\" 4K Monitor", brand: "PixelView",
    modelNumber: "PV-27U", category: "Electronics", categorySlug: "electronics", image: ph("PixelView 27in 4K Monitor"),
    specs: [
      { group: "Display", attribute: "Resolution", value: "3840x2160 (4K UHD)" },
      { group: "Display", attribute: "Panel", value: "IPS, 99% sRGB" },
      { group: "Connectivity", attribute: "Ports", value: "HDMI 2.1, DisplayPort, USB-C" },
      { group: "Performance", attribute: "Refresh rate", value: "60Hz" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKPV27", price: 27999, discountPct: 20, rating: 4.5, reviewCount: 2140 },
      { merchant: "Croma", sku: "pv27", price: 28999, discountPct: 17, rating: 4.4, reviewCount: 310 },
      { merchant: "Amazon", sku: "B0MOCKPV27US", price: 339, country: "US", discountPct: 18, rating: 4.5, reviewCount: 2140 },
    ],
    trendScore: 65,
  }),
  mk({
    id: "p7", slug: "breezecool-tower-fan", title: "BreezeCool Tower Fan", brand: "BreezeCool",
    category: "Home appliances", categorySlug: "home-appliances", image: ph("BreezeCool Tower Fan"),
    specs: [
      { group: "Performance", attribute: "Speed settings", value: "3 speeds + oscillation" },
      { group: "Build", attribute: "Height", value: "100cm" },
      { group: "Controls", attribute: "Remote", value: "Included, with timer" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKBC100", price: 3299, discountPct: 22, rating: 4.2, reviewCount: 1560 }],
    trendScore: 45,
  }),
  mk({
    id: "p8", slug: "aquapure-ro-purifier", title: "AquaPure RO+UV Water Purifier", brand: "AquaPure",
    modelNumber: "AP-RO7", category: "Home appliances", categorySlug: "home-appliances", image: ph("AquaPure RO+UV Water Purifier"),
    specs: [
      { group: "Purification", attribute: "Technology", value: "RO + UV + UF" },
      { group: "Capacity", attribute: "Storage tank", value: "7 litres" },
      { group: "Performance", attribute: "TDS controller", value: "Yes, adjustable" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKAPRO7", price: 8999, discountPct: 25, rating: 4.3, reviewCount: 3980 },
      { merchant: "Flipkart", sku: "apro7", price: 9299, discountPct: 22, rating: 4.2, reviewCount: 2210 },
    ],
    trendScore: 52,
  }),
  mk({
    id: "p9", slug: "denim-trail-jacket", title: "Denim Trail Jacket", brand: "Wayfare",
    category: "Fashion", categorySlug: "fashion", image: ph("Denim Trail Jacket"),
    specs: [
      { group: "Material", attribute: "Fabric", value: "100% cotton denim" },
      { group: "Fit", attribute: "Fit type", value: "Regular fit" },
      { group: "Design", attribute: "Closure", value: "Button-front" },
    ],
    offers: [
      { merchant: "Myntra", sku: "wayfare-jacket", price: 1799, discountPct: 40, rating: 4.1, reviewCount: 890 },
      { merchant: "Amazon", sku: "B0MOCKWFJK", price: 1899, discountPct: 36, rating: 4.0, reviewCount: 1120 },
    ],
    trendScore: 39,
  }),
  mk({
    id: "p10", slug: "stride-running-shoes", title: "Stride Pro Running Shoes", brand: "Stride",
    modelNumber: "ST-RUN3", category: "Fashion", categorySlug: "fashion", image: ph("Stride Pro Running Shoes"),
    specs: [
      { group: "Build", attribute: "Sole", value: "EVA cushioned midsole" },
      { group: "Material", attribute: "Upper", value: "Breathable mesh" },
      { group: "Design", attribute: "Use case", value: "Road running, daily training" },
    ],
    offers: [
      { merchant: "Myntra", sku: "stride-run3", price: 2699, discountPct: 33, rating: 4.4, reviewCount: 5230 },
      { merchant: "Amazon", sku: "B0MOCKSTRUN3", price: 2799, discountPct: 30, rating: 4.3, reviewCount: 4110 },
      { merchant: "Amazon", sku: "B0MOCKSTRUN3US", price: 54, country: "US", discountPct: 20, rating: 4.3, reviewCount: 4110 },
    ],
    trendScore: 68,
  }),
  mk({
    id: "p11", slug: "glowlab-vitamin-c-serum", title: "GlowLab Vitamin C Serum", brand: "GlowLab",
    category: "Beauty", categorySlug: "beauty", image: ph("GlowLab Vitamin C Serum"),
    specs: [
      { group: "Formula", attribute: "Key ingredient", value: "20% Vitamin C + Hyaluronic Acid" },
      { group: "Volume", attribute: "Size", value: "30ml" },
      { group: "Skin type", attribute: "Suitable for", value: "All skin types" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKGLC20", price: 649, discountPct: 35, rating: 4.5, reviewCount: 8760 },
      { merchant: "Flipkart", sku: "glc20", price: 699, discountPct: 30, rating: 4.4, reviewCount: 3210 },
    ],
    trendScore: 71,
  }),
  mk({
    id: "p12", slug: "pureglow-hair-dryer", title: "PureGlow Ionic Hair Dryer", brand: "PureGlow",
    modelNumber: "PG-HD500", category: "Beauty", categorySlug: "beauty", image: ph("PureGlow Ionic Hair Dryer"),
    specs: [
      { group: "Performance", attribute: "Power", value: "2000W" },
      { group: "Technology", attribute: "Ionic conditioning", value: "Yes" },
      { group: "Controls", attribute: "Heat/speed settings", value: "3 heat, 2 speed" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKPGHD5", price: 1499, discountPct: 25, rating: 4.2, reviewCount: 2340 }],
    trendScore: 44,
  }),
  mk({
    id: "p13", slug: "novastrike-mechanical-keyboard", title: "NovaStrike Mechanical Keyboard", brand: "NovaStrike",
    modelNumber: "NS-K87", category: "Gaming", categorySlug: "gaming", image: ph("NovaStrike Mechanical Keyboard"),
    specs: [
      { group: "Switches", attribute: "Switch type", value: "Hot-swappable mechanical" },
      { group: "Layout", attribute: "Layout", value: "TKL (87 keys)" },
      { group: "Lighting", attribute: "Backlight", value: "RGB, per-key" },
      { group: "Connectivity", attribute: "Connection", value: "USB-C wired + 2.4GHz wireless" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKNSK87", price: 4499, discountPct: 25, rating: 4.6, reviewCount: 3120 },
      { merchant: "Flipkart", sku: "nsk87", price: 4699, discountPct: 22, rating: 4.5, reviewCount: 1870 },
      { merchant: "Amazon", sku: "B0MOCKNSK87US", price: 64, country: "US", discountPct: 15, rating: 4.6, reviewCount: 3120 },
    ],
    trendScore: 79,
  }),
  mk({
    id: "p14", slug: "arcplay-wireless-controller", title: "ArcPlay Wireless Controller", brand: "ArcPlay",
    category: "Gaming", categorySlug: "gaming", image: ph("ArcPlay Wireless Controller"),
    specs: [
      { group: "Connectivity", attribute: "Connection", value: "Bluetooth + USB-C wired" },
      { group: "Battery", attribute: "Playtime", value: "20 hours" },
      { group: "Compatibility", attribute: "Works with", value: "PC, Android, iOS" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKAPWC1", price: 1999, discountPct: 20, rating: 4.3, reviewCount: 2980 }],
    trendScore: 55,
  }),
  mk({
    id: "p15", slug: "cozynest-baby-stroller", title: "CozyNest 3-in-1 Baby Stroller", brand: "CozyNest",
    modelNumber: "CN-S300", category: "Baby products", categorySlug: "baby-products", image: ph("CozyNest 3-in-1 Baby Stroller"),
    specs: [
      { group: "Design", attribute: "Configuration", value: "3-in-1 (stroller, car seat, bassinet)" },
      { group: "Build", attribute: "Frame", value: "Aluminum, foldable" },
      { group: "Safety", attribute: "Harness", value: "5-point safety harness" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKCNS300", price: 12999, discountPct: 30, rating: 4.5, reviewCount: 1240 },
      { merchant: "Flipkart", sku: "cns300", price: 13499, discountPct: 27, rating: 4.4, reviewCount: 680 },
    ],
    trendScore: 48,
  }),
  mk({
    id: "p16", slug: "driveguard-dash-cam", title: "DriveGuard 4K Dash Cam", brand: "DriveGuard",
    modelNumber: "DG-4K2", category: "Automotive", categorySlug: "automotive", image: ph("DriveGuard 4K Dash Cam"),
    specs: [
      { group: "Recording", attribute: "Resolution", value: "4K front, 1080p rear" },
      { group: "Features", attribute: "Night vision", value: "Yes, IR-enhanced" },
      { group: "Storage", attribute: "Storage", value: "MicroSD up to 256GB (not included)" },
      { group: "Features", attribute: "GPS", value: "Built-in" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKDG4K2", price: 5999, discountPct: 33, rating: 4.4, reviewCount: 1980 },
      { merchant: "Amazon", sku: "B0MOCKDG4K2AE", price: 249, country: "AE", discountPct: 25, rating: 4.4, reviewCount: 1980 },
      { merchant: "Sharaf DG", sku: "dg4k2", price: 259, country: "AE", discountPct: 22, rating: 4.3, reviewCount: 340 },
    ],
    trendScore: 57,
  }),
  mk({
    id: "p17", slug: "chefline-air-fryer-5l", title: "ChefLine Digital Air Fryer 5L", brand: "ChefLine",
    modelNumber: "CL-AF5", category: "Kitchen", categorySlug: "kitchen", image: ph("ChefLine Digital Air Fryer 5L"),
    specs: [
      { group: "Capacity", attribute: "Volume", value: "5 litres" },
      { group: "Controls", attribute: "Interface", value: "Digital touchscreen, 8 presets" },
      { group: "Performance", attribute: "Power", value: "1700W" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKCLAF5", price: 4999, discountPct: 38, rating: 4.5, reviewCount: 6420 },
      { merchant: "Flipkart", sku: "claf5", price: 5199, discountPct: 35, rating: 4.4, reviewCount: 3980 },
      { merchant: "Croma", sku: "claf5", price: 5099, discountPct: 36, rating: 4.4, reviewCount: 890 },
    ],
    trendScore: 82,
  }),
  mk({
    id: "p18", slug: "brewmaster-espresso-machine", title: "BrewMaster Espresso Machine", brand: "BrewMaster",
    modelNumber: "BM-ES15", category: "Kitchen", categorySlug: "kitchen", image: ph("BrewMaster Espresso Machine"),
    specs: [
      { group: "Performance", attribute: "Pump pressure", value: "15 bar" },
      { group: "Capacity", attribute: "Water tank", value: "1.2 litres" },
      { group: "Features", attribute: "Milk frother", value: "Built-in steam wand" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKBMES15", price: 10999, discountPct: 21, rating: 4.3, reviewCount: 1420 },
      { merchant: "Amazon", sku: "B0MOCKBMES15US", price: 149, country: "US", discountPct: 18, rating: 4.3, reviewCount: 1420 },
      { merchant: "Amazon", sku: "B0MOCKBMES15GB", price: 119, country: "GB", discountPct: 15, rating: 4.3, reviewCount: 1420 },
    ],
    trendScore: 63,
  }),
  mk({
    id: "p19", slug: "homesync-smart-plug-4pack", title: "HomeSync Smart Plug (4-Pack)", brand: "HomeSync",
    category: "Smart home", categorySlug: "smart-home", image: ph("HomeSync Smart Plug (4-Pack)"),
    specs: [
      { group: "Connectivity", attribute: "Protocol", value: "Wi-Fi 2.4GHz" },
      { group: "Compatibility", attribute: "Works with", value: "Alexa, Google Home" },
      { group: "Features", attribute: "Scheduling", value: "App-based scheduling + energy monitoring" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKHS4PK", price: 1899, discountPct: 30, rating: 4.4, reviewCount: 5670 },
      { merchant: "Flipkart", sku: "hs4pk", price: 1999, discountPct: 27, rating: 4.3, reviewCount: 2340 },
    ],
    trendScore: 60,
  }),
  mk({
    id: "p20", slug: "voyager-40l-backpack", title: "Voyager 40L Travel Backpack", brand: "Voyager",
    modelNumber: "VG-40L", category: "Travel accessories", categorySlug: "travel-accessories", image: ph("Voyager 40L Travel Backpack"),
    specs: [
      { group: "Capacity", attribute: "Volume", value: "40 litres" },
      { group: "Build", attribute: "Material", value: "Water-resistant ripstop nylon" },
      { group: "Design", attribute: "Compartments", value: "Laptop sleeve + shoe compartment" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKVG40L", price: 2999, discountPct: 25, rating: 4.5, reviewCount: 3450 },
      { merchant: "Amazon", sku: "B0MOCKVG40LAE", price: 129, country: "AE", discountPct: 20, rating: 4.5, reviewCount: 3450 },
      { merchant: "AliExpress", sku: "1005mockvg40l", price: 32, country: "US", discountPct: 30, rating: 4.2, reviewCount: 890 },
    ],
    trendScore: 66,
  }),
  mk({
    id: "p21", slug: "vertex-gaming-laptop-15", title: "Vertex Strike Gaming Laptop 15", brand: "Vertex",
    modelNumber: "VX-G15", category: "Laptops", categorySlug: "laptops", image: ph("Vertex Strike Gaming Laptop 15"),
    specs: [
      { group: "Display", attribute: "Screen", value: "15.6\" QHD, 165Hz" },
      { group: "Performance", attribute: "GPU", value: "Discrete gaming GPU, 8GB VRAM" },
      { group: "Performance", attribute: "RAM", value: "32GB" },
      { group: "Storage", attribute: "SSD", value: "1TB NVMe" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKVXG15", price: 124999, discountPct: 14, rating: 4.6, reviewCount: 1670 },
      { merchant: "Croma", sku: "vxg15", price: 126999, discountPct: 12, rating: 4.5, reviewCount: 320 },
    ],
    trendScore: 76,
  }),
  mk({
    id: "p22", slug: "pulsefit-smart-treadmill", title: "PulseFit Smart Treadmill", brand: "PulseFit",
    modelNumber: "PF-T900", category: "Fitness", categorySlug: "fitness", image: ph("PulseFit Smart Treadmill"),
    specs: [
      { group: "Performance", attribute: "Speed range", value: "1-16 km/h" },
      { group: "Build", attribute: "Running surface", value: "128 x 44 cm" },
      { group: "Features", attribute: "Incline", value: "Auto-incline, 0-15%" },
      { group: "Smart", attribute: "Display", value: "10\" touchscreen with workout apps" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKPFT900", price: 54999, discountPct: 20, rating: 4.4, reviewCount: 890 },
      { merchant: "Flipkart", sku: "pft900", price: 56999, discountPct: 17, rating: 4.3, reviewCount: 410 },
    ],
    trendScore: 62,
  }),
  mk({
    id: "p23", slug: "frostking-mini-fridge-50l", title: "FrostKing Mini Fridge 50L", brand: "FrostKing",
    category: "Home appliances", categorySlug: "home-appliances", image: ph("FrostKing Mini Fridge 50L"),
    specs: [
      { group: "Capacity", attribute: "Volume", value: "50 litres" },
      { group: "Efficiency", attribute: "Energy rating", value: "4-star" },
      { group: "Design", attribute: "Use case", value: "Dorm room, office, bar" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKFK50L", price: 7499, discountPct: 19, rating: 4.2, reviewCount: 1120 }],
    trendScore: 41,
  }),

  // ---- Expansion batch: more depth per category, more countries/merchants ----
  mk({
    id: "p24", slug: "solaris-smartwatch-gt3", title: "Solaris SmartWatch GT3", brand: "Solaris",
    modelNumber: "SL-GT3", category: "Electronics", categorySlug: "electronics", image: ph("Solaris SmartWatch GT3"),
    specs: [
      { group: "Display", attribute: "Screen", value: "1.43\" AMOLED, always-on" },
      { group: "Health", attribute: "Sensors", value: "SpO2, heart rate, sleep tracking" },
      { group: "Battery", attribute: "Life", value: "Up to 10 days" },
      { group: "Build", attribute: "Water resistance", value: "5ATM" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKSLGT3", price: 3499, discountPct: 30, rating: 4.4, reviewCount: 6210 },
      { merchant: "Flipkart", sku: "slgt3", price: 3599, discountPct: 27, rating: 4.3, reviewCount: 3980 },
      { merchant: "Amazon", sku: "B0MOCKSLGT3AE", price: 149, country: "AE", discountPct: 25, rating: 4.4, reviewCount: 6210 },
      { merchant: "noon", sku: "slgt3-sa", price: 159, country: "SA", discountPct: 22, rating: 4.3, reviewCount: 1420 },
    ],
    trendScore: 78,
  }),
  mk({
    id: "p25", slug: "clarity-noise-cancelling-headphones", title: "Clarity Pro Noise-Cancelling Headphones", brand: "Clarity",
    modelNumber: "CL-NC900", category: "Electronics", categorySlug: "electronics", image: ph("Clarity Pro NC Headphones"),
    specs: [
      { group: "Audio", attribute: "Driver", value: "40mm dynamic" },
      { group: "Noise cancellation", attribute: "ANC level", value: "Adaptive, up to 35dB reduction" },
      { group: "Battery", attribute: "Playback", value: "40 hours (ANC on)" },
      { group: "Connectivity", attribute: "Bluetooth", value: "5.3, multipoint" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKCLNC9", price: 8999, discountPct: 25, rating: 4.6, reviewCount: 4210 },
      { merchant: "Croma", sku: "clnc9", price: 9299, discountPct: 22, rating: 4.5, reviewCount: 680 },
      { merchant: "Amazon", sku: "B0MOCKCLNC9US", price: 109, country: "US", discountPct: 20, rating: 4.6, reviewCount: 4210 },
      { merchant: "Amazon", sku: "B0MOCKCLNC9GB", price: 89, country: "GB", discountPct: 18, rating: 4.6, reviewCount: 4210 },
    ],
    trendScore: 69,
  }),
  mk({
    id: "p26", slug: "orbit-mini-projector", title: "Orbit Mini Portable Projector", brand: "Orbit",
    modelNumber: "OR-MP200", category: "Electronics", categorySlug: "electronics", image: ph("Orbit Mini Projector"),
    specs: [
      { group: "Display", attribute: "Resolution", value: "1080p native" },
      { group: "Brightness", attribute: "Lumens", value: "300 ANSI lumens" },
      { group: "Connectivity", attribute: "Ports", value: "HDMI, USB-C, Wi-Fi casting" },
      { group: "Battery", attribute: "Runtime", value: "3 hours built-in battery" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKORMP2", price: 12999, discountPct: 28, rating: 4.2, reviewCount: 890 }],
    trendScore: 53,
  }),
  mk({
    id: "p27", slug: "titan-flip-6g-phone", title: "Titan Flip 6G Foldable", brand: "Titan",
    modelNumber: "TT-FL6G", category: "Mobile phones", categorySlug: "mobile-phones", image: ph("Titan Flip 6G Foldable"),
    specs: [
      { group: "Display", attribute: "Main screen", value: "6.7\" foldable AMOLED" },
      { group: "Display", attribute: "Cover screen", value: "3.4\" AMOLED" },
      { group: "Performance", attribute: "Chipset", value: "Flagship octa-core" },
      { group: "Camera", attribute: "Rear camera", value: "50MP dual sensor" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKTTFL6", price: 84999, discountPct: 12, rating: 4.5, reviewCount: 1980 },
      { merchant: "Amazon", sku: "B0MOCKTTFL6AE", price: 3299, country: "AE", discountPct: 10, rating: 4.5, reviewCount: 1980 },
      { merchant: "noon", sku: "ttfl6-sa", price: 3399, country: "SA", discountPct: 9, rating: 4.4, reviewCount: 610 },
    ],
    trendScore: 84,
  }),
  mk({
    id: "p28", slug: "coral-budget-4g-phone", title: "Coral Spark 4G", brand: "Coral",
    modelNumber: "CR-SP4", category: "Mobile phones", categorySlug: "mobile-phones", image: ph("Coral Spark 4G"),
    specs: [
      { group: "Display", attribute: "Screen", value: "6.5\" HD+" },
      { group: "Battery", attribute: "Capacity", value: "5000mAh" },
      { group: "Storage", attribute: "Storage", value: "64GB, expandable" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKCRSP4", price: 7499, discountPct: 20, rating: 3.9, reviewCount: 2340 },
      { merchant: "Snapdeal", sku: "crsp4", price: 7299, discountPct: 22, rating: 3.8, reviewCount: 610 },
    ],
    trendScore: 42,
  }),
  mk({
    id: "p29", slug: "voltframe-14-business-laptop", title: "VoltFrame 14 Business Laptop", brand: "VoltFrame",
    modelNumber: "VF-B14", category: "Laptops", categorySlug: "laptops", image: ph("VoltFrame 14 Business Laptop"),
    specs: [
      { group: "Display", attribute: "Screen", value: "14\" FHD anti-glare" },
      { group: "Performance", attribute: "Processor", value: "Latest-gen x86, 6-core" },
      { group: "Performance", attribute: "RAM", value: "16GB" },
      { group: "Storage", attribute: "SSD", value: "512GB NVMe" },
      { group: "Security", attribute: "Extras", value: "Fingerprint reader, TPM 2.0" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKVFB14", price: 68999, discountPct: 15, rating: 4.4, reviewCount: 1240 },
      { merchant: "Croma", sku: "vfb14", price: 70499, discountPct: 13, rating: 4.3, reviewCount: 290 },
    ],
    trendScore: 59,
  }),
  mk({
    id: "p30", slug: "featherbook-11-budget-laptop", title: "FeatherBook 11 Budget Laptop", brand: "FeatherBook",
    category: "Laptops", categorySlug: "laptops", image: ph("FeatherBook 11 Budget Laptop"),
    specs: [
      { group: "Display", attribute: "Screen", value: "11.6\" HD" },
      { group: "Performance", attribute: "RAM", value: "8GB" },
      { group: "Storage", attribute: "SSD", value: "256GB" },
      { group: "Battery", attribute: "Rated life", value: "10 hours" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKFB11", price: 27999, discountPct: 22, rating: 4.0, reviewCount: 980 },
      { merchant: "Flipkart", sku: "fb11", price: 28499, discountPct: 20, rating: 3.9, reviewCount: 540 },
    ],
    trendScore: 47,
  }),
  mk({
    id: "p31", slug: "urbanwear-rain-shell-jacket", title: "UrbanWear Packable Rain Shell", brand: "UrbanWear",
    category: "Fashion", categorySlug: "fashion", image: ph("UrbanWear Rain Shell Jacket"),
    specs: [
      { group: "Material", attribute: "Fabric", value: "Ripstop nylon, waterproof coating" },
      { group: "Design", attribute: "Packability", value: "Folds into own pocket" },
      { group: "Fit", attribute: "Fit type", value: "Regular, unisex sizing" },
    ],
    offers: [
      { merchant: "Myntra", sku: "uw-rainshell", price: 2199, discountPct: 38, rating: 4.2, reviewCount: 1560 },
      { merchant: "Amazon", sku: "B0MOCKUWRS", price: 2299, discountPct: 35, rating: 4.1, reviewCount: 2020 },
    ],
    trendScore: 51,
  }),
  mk({
    id: "p32", slug: "meridian-analog-watch", title: "Meridian Classic Analog Watch", brand: "Meridian",
    modelNumber: "MR-CL42", category: "Fashion", categorySlug: "fashion", image: ph("Meridian Classic Analog Watch"),
    specs: [
      { group: "Build", attribute: "Case material", value: "Stainless steel, 42mm" },
      { group: "Movement", attribute: "Type", value: "Quartz" },
      { group: "Water resistance", attribute: "Rating", value: "5 ATM" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKMRCL4", price: 3999, discountPct: 40, rating: 4.5, reviewCount: 3210 },
      { merchant: "Myntra", sku: "mr-cl42", price: 4199, discountPct: 37, rating: 4.4, reviewCount: 1870 },
      { merchant: "Amazon", sku: "B0MOCKMRCL4US", price: 59, country: "US", discountPct: 25, rating: 4.5, reviewCount: 3210 },
    ],
    trendScore: 56,
  }),
  mk({
    id: "p33", slug: "luminous-retinol-night-cream", title: "Luminous Retinol Night Cream", brand: "Luminous",
    category: "Beauty", categorySlug: "beauty", image: ph("Luminous Retinol Night Cream"),
    specs: [
      { group: "Formula", attribute: "Key ingredient", value: "0.3% Retinol + Peptides" },
      { group: "Volume", attribute: "Size", value: "50g" },
      { group: "Use", attribute: "Application", value: "Nightly, after cleansing" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKLRNC5", price: 899, discountPct: 32, rating: 4.4, reviewCount: 5430 },
      { merchant: "Flipkart", sku: "lrnc5", price: 949, discountPct: 28, rating: 4.3, reviewCount: 2110 },
    ],
    trendScore: 64,
  }),
  mk({
    id: "p34", slug: "verve-electric-trimmer", title: "Verve Precision Electric Trimmer", brand: "Verve",
    modelNumber: "VR-T400", category: "Beauty", categorySlug: "beauty", image: ph("Verve Precision Trimmer"),
    specs: [
      { group: "Performance", attribute: "Motor", value: "USB-C rechargeable, 90 min runtime" },
      { group: "Precision", attribute: "Length settings", value: "40 length settings" },
      { group: "Build", attribute: "Water resistance", value: "IPX7, wet/dry use" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKVRT4", price: 1799, discountPct: 30, rating: 4.3, reviewCount: 4120 }],
    trendScore: 49,
  }),
  mk({
    id: "p35", slug: "quantum-ultrawide-gaming-monitor", title: "Quantum 34\" Ultrawide Gaming Monitor", brand: "Quantum",
    modelNumber: "QT-UW34", category: "Gaming", categorySlug: "gaming", image: ph("Quantum Ultrawide Gaming Monitor"),
    specs: [
      { group: "Display", attribute: "Resolution", value: "3440x1440 (WQHD)" },
      { group: "Performance", attribute: "Refresh rate", value: "165Hz, 1ms response" },
      { group: "Features", attribute: "Sync", value: "G-Sync/FreeSync compatible" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKQTUW3", price: 32999, discountPct: 18, rating: 4.6, reviewCount: 1340 },
      { merchant: "Croma", sku: "qtuw3", price: 33999, discountPct: 15, rating: 4.5, reviewCount: 220 },
      { merchant: "Amazon", sku: "B0MOCKQTUW3US", price: 399, country: "US", discountPct: 16, rating: 4.6, reviewCount: 1340 },
    ],
    trendScore: 73,
  }),
  mk({
    id: "p36", slug: "vaporx-gaming-headset", title: "VaporX 7.1 Gaming Headset", brand: "VaporX",
    category: "Gaming", categorySlug: "gaming", image: ph("VaporX Gaming Headset"),
    specs: [
      { group: "Audio", attribute: "Sound", value: "7.1 virtual surround" },
      { group: "Build", attribute: "Mic", value: "Detachable noise-cancelling mic" },
      { group: "Connectivity", attribute: "Connection", value: "USB / 3.5mm" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKVX71", price: 2799, discountPct: 30, rating: 4.3, reviewCount: 2870 },
      { merchant: "Flipkart", sku: "vx71", price: 2899, discountPct: 27, rating: 4.2, reviewCount: 1340 },
    ],
    trendScore: 60,
  }),
  mk({
    id: "p37", slug: "littleone-baby-monitor", title: "LittleOne Video Baby Monitor", brand: "LittleOne",
    modelNumber: "LO-VM2", category: "Baby products", categorySlug: "baby-products", image: ph("LittleOne Video Baby Monitor"),
    specs: [
      { group: "Video", attribute: "Resolution", value: "1080p with night vision" },
      { group: "Range", attribute: "Wireless range", value: "Up to 300m line of sight" },
      { group: "Features", attribute: "Extras", value: "Two-way audio, temperature sensor" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKLOVM2", price: 5999, discountPct: 25, rating: 4.5, reviewCount: 1780 },
      { merchant: "Flipkart", sku: "lovm2", price: 6199, discountPct: 22, rating: 4.4, reviewCount: 890 },
    ],
    trendScore: 54,
  }),
  mk({
    id: "p38", slug: "tinytrek-baby-car-seat", title: "TinyTrek Convertible Car Seat", brand: "TinyTrek",
    modelNumber: "TT-CS2", category: "Baby products", categorySlug: "baby-products", image: ph("TinyTrek Convertible Car Seat"),
    specs: [
      { group: "Safety", attribute: "Standard", value: "Meets ECE R44/04 safety standard" },
      { group: "Design", attribute: "Configuration", value: "Rear- and forward-facing convertible" },
      { group: "Comfort", attribute: "Padding", value: "5-point harness, memory foam padding" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKTTCS2", price: 9999, discountPct: 28, rating: 4.6, reviewCount: 2140 }],
    trendScore: 46,
  }),
  mk({
    id: "p39", slug: "trailhawk-roof-cargo-box", title: "TrailHawk Roof Cargo Box 400L", brand: "TrailHawk",
    category: "Automotive", categorySlug: "automotive", image: ph("TrailHawk Roof Cargo Box"),
    specs: [
      { group: "Capacity", attribute: "Volume", value: "400 litres" },
      { group: "Build", attribute: "Material", value: "ABS shell, UV-resistant" },
      { group: "Mounting", attribute: "Compatibility", value: "Universal roof rail mount" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKTHRC4", price: 13999, discountPct: 20, rating: 4.4, reviewCount: 640 },
      { merchant: "Amazon", sku: "B0MOCKTHRC4AE", price: 549, country: "AE", discountPct: 18, rating: 4.4, reviewCount: 640 },
    ],
    trendScore: 43,
  }),
  mk({
    id: "p40", slug: "voltguard-jump-starter", title: "VoltGuard Portable Jump Starter", brand: "VoltGuard",
    modelNumber: "VG-JS1000", category: "Automotive", categorySlug: "automotive", image: ph("VoltGuard Jump Starter"),
    specs: [
      { group: "Performance", attribute: "Peak current", value: "1000A peak" },
      { group: "Extras", attribute: "Additional features", value: "USB power bank, LED flashlight" },
      { group: "Compatibility", attribute: "Works with", value: "Petrol up to 6L, diesel up to 4L" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKVGJS1", price: 4499, discountPct: 30, rating: 4.5, reviewCount: 3120 },
      { merchant: "noon", sku: "vgjs1-ae", price: 179, country: "AE", discountPct: 25, rating: 4.4, reviewCount: 780 },
    ],
    trendScore: 58,
  }),
  mk({
    id: "p41", slug: "steamwave-food-steamer", title: "SteamWave 3-Tier Food Steamer", brand: "SteamWave",
    category: "Kitchen", categorySlug: "kitchen", image: ph("SteamWave Food Steamer"),
    specs: [
      { group: "Capacity", attribute: "Tiers", value: "3 stackable tiers" },
      { group: "Performance", attribute: "Power", value: "900W" },
      { group: "Controls", attribute: "Timer", value: "60-minute timer with auto shut-off" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKSWFS3", price: 2999, discountPct: 26, rating: 4.2, reviewCount: 1120 }],
    trendScore: 44,
  }),
  mk({
    id: "p42", slug: "grindforge-burr-coffee-grinder", title: "GrindForge Conical Burr Coffee Grinder", brand: "GrindForge",
    modelNumber: "GF-CB15", category: "Kitchen", categorySlug: "kitchen", image: ph("GrindForge Burr Coffee Grinder"),
    specs: [
      { group: "Grinding", attribute: "Burr type", value: "Conical steel burr" },
      { group: "Settings", attribute: "Grind settings", value: "15 grind sizes" },
      { group: "Capacity", attribute: "Hopper", value: "250g bean hopper" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKGFCB1", price: 4999, discountPct: 22, rating: 4.5, reviewCount: 1890 },
      { merchant: "Amazon", sku: "B0MOCKGFCB1US", price: 69, country: "US", discountPct: 18, rating: 4.5, reviewCount: 1890 },
    ],
    trendScore: 61,
  }),
  mk({
    id: "p43", slug: "nimbus-robot-vacuum", title: "Nimbus RoboClean Robot Vacuum", brand: "Nimbus",
    modelNumber: "NM-RC500", category: "Smart home", categorySlug: "smart-home", image: ph("Nimbus RoboClean Robot Vacuum"),
    specs: [
      { group: "Cleaning", attribute: "Suction power", value: "2700Pa" },
      { group: "Navigation", attribute: "Mapping", value: "LiDAR-based smart mapping" },
      { group: "Smart", attribute: "App control", value: "Wi-Fi + app scheduling, Alexa/Google" },
      { group: "Battery", attribute: "Runtime", value: "150 minutes, auto-return to dock" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKNMRC5", price: 18999, discountPct: 32, rating: 4.4, reviewCount: 2670 },
      { merchant: "Flipkart", sku: "nmrc5", price: 19499, discountPct: 29, rating: 4.3, reviewCount: 1120 },
      { merchant: "Croma", sku: "nmrc5", price: 19299, discountPct: 30, rating: 4.3, reviewCount: 340 },
    ],
    trendScore: 80,
  }),
  mk({
    id: "p44", slug: "homesync-video-doorbell", title: "HomeSync Smart Video Doorbell", brand: "HomeSync",
    modelNumber: "HS-VD2", category: "Smart home", categorySlug: "smart-home", image: ph("HomeSync Smart Video Doorbell"),
    specs: [
      { group: "Video", attribute: "Resolution", value: "2K HDR with night vision" },
      { group: "Detection", attribute: "Motion", value: "AI person detection, no false alerts" },
      { group: "Power", attribute: "Power source", value: "Battery or wired, both supported" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKHSVD2", price: 6499, discountPct: 27, rating: 4.3, reviewCount: 1980 },
      { merchant: "Amazon", sku: "B0MOCKHSVD2AE", price: 259, country: "AE", discountPct: 22, rating: 4.3, reviewCount: 1980 },
      { merchant: "Sharaf DG", sku: "hsvd2", price: 269, country: "AE", discountPct: 19, rating: 4.2, reviewCount: 310 },
    ],
    trendScore: 67,
  }),
  mk({
    id: "p45", slug: "roamlite-carry-on-luggage", title: "RoamLite Hardshell Carry-On", brand: "RoamLite",
    modelNumber: "RL-CO21", category: "Travel accessories", categorySlug: "travel-accessories", image: ph("RoamLite Hardshell Carry-On"),
    specs: [
      { group: "Capacity", attribute: "Size", value: "21\" cabin-approved" },
      { group: "Build", attribute: "Shell material", value: "Polycarbonate hardshell" },
      { group: "Wheels", attribute: "Wheel type", value: "360° spinner wheels" },
      { group: "Security", attribute: "Lock", value: "TSA-approved combination lock" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKRLCO2", price: 5999, discountPct: 35, rating: 4.5, reviewCount: 4320 },
      { merchant: "Amazon", sku: "B0MOCKRLCO2US", price: 79, country: "US", discountPct: 25, rating: 4.5, reviewCount: 4320 },
      { merchant: "Amazon", sku: "B0MOCKRLCO2GB", price: 64, country: "GB", discountPct: 22, rating: 4.5, reviewCount: 4320 },
    ],
    trendScore: 62,
  }),
  mk({
    id: "p46", slug: "compasspoint-travel-organizer", title: "CompassPoint Packing Cube Set", brand: "CompassPoint",
    category: "Travel accessories", categorySlug: "travel-accessories", image: ph("CompassPoint Packing Cube Set"),
    specs: [
      { group: "Set", attribute: "Contents", value: "6-piece packing cube set, varied sizes" },
      { group: "Material", attribute: "Fabric", value: "Ripstop nylon, mesh top panel" },
      { group: "Design", attribute: "Compression", value: "Dual zip compression" },
    ],
    offers: [
      { merchant: "Amazon", sku: "B0MOCKCPPC6", price: 1499, discountPct: 40, rating: 4.6, reviewCount: 6780 },
      { merchant: "Myntra", sku: "cp-pc6", price: 1599, discountPct: 36, rating: 4.5, reviewCount: 1230 },
    ],
    trendScore: 57,
  }),
];

// ---------- Query helpers ----------

export function getAllProducts(): Product[] {
  return mockProducts;
}

export function getProductBySlug(slug: string): Product | undefined {
  return mockProducts.find((p) => p.slug === slug);
}

export function getTrendingProducts(limit = 10): Product[] {
  return [...mockProducts].sort((a, b) => b.trendScore - a.trendScore).slice(0, limit);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return mockProducts.filter((p) => p.categorySlug === categorySlug);
}

// Cheapest offer for a given country. Falls back to India (never to "all
// offers regardless of country") if nothing is listed for that country yet
// — mixing currencies in one result was a real bug: a visitor whose
// country had no matching offers would see USD and INR prices jumbled
// together in the same list, sorted by raw number as if they were the
// same currency.
function offersInCountryOrIndiaFallback(product: Product, country: CountryCode): { offers: Offer[]; usedFallback: boolean } {
  const inCountry = product.offers.filter((o) => o.country === country);
  if (inCountry.length > 0) return { offers: inCountry, usedFallback: false };

  const indiaOffers = product.offers.filter((o) => o.country === "IN");
  if (indiaOffers.length > 0) return { offers: indiaOffers, usedFallback: true };

  // Every mock product has at least one India offer, so this only fires if
  // that ever stops being true — last resort so the page never renders
  // completely empty.
  return { offers: product.offers, usedFallback: true };
}

export function lowestOfferFor(product: Product, country: CountryCode = "IN"): Offer {
  const { offers } = offersInCountryOrIndiaFallback(product, country);
  return [...offers].sort((a, b) => a.price - b.price)[0];
}

export function offersForCountry(product: Product, country: CountryCode): Offer[] {
  return offersInCountryOrIndiaFallback(product, country).offers;
}

// Lets the UI show "not available in your country, showing India pricing"
// instead of silently substituting India offers with no explanation.
export function isUsingCountryFallback(product: Product, country: CountryCode): boolean {
  return offersInCountryOrIndiaFallback(product, country).usedFallback;
}
