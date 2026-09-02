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

const MERCHANT_URL_PATTERNS: Record<string, (sku: string, country: CountryCode) => string> = {
  Amazon: (sku, country) => `https://www.${AMAZON_DOMAIN_BY_COUNTRY[country]}/dp/${sku}?tag=dealscoutai-21`,
  Flipkart: (sku) => `https://www.flipkart.com/mock/${sku}?affid=dealscoutai`,
  eBay: (sku) => `https://www.ebay.com/itm/${sku}?campid=dealscoutai`,
  Walmart: (sku) => `https://www.walmart.com/ip/mock/${sku}?affp1=dealscoutai`,
  AliExpress: (sku) => `https://www.aliexpress.com/item/${sku}.html?aff_trace_key=dealscoutai`,
  Myntra: (sku) => `https://www.myntra.com/mock/${sku}?utm_source=dealscoutai`,
  Croma: (sku) => `https://www.croma.com/mock/${sku}?utm_source=dealscoutai`,
  "Reliance Digital": (sku) => `https://www.reliancedigital.in/mock/${sku}?utm_source=dealscoutai`,
  Snapdeal: (sku) => `https://www.snapdeal.com/product/mock/${sku}?utm_source=dealscoutai`,
  noon: (sku, country) => `https://www.noon.com/${country === "SA" ? "saudi-en" : "uae-en"}/mock/${sku}?utm_source=dealscoutai`,
  "Sharaf DG": (sku) => `https://www.sharafdg.com/mock/${sku}?utm_source=dealscoutai`,
  Extra: (sku) => `https://www.extra.com/mock/${sku}?utm_source=dealscoutai`,
  Jarir: (sku) => `https://www.jarir.com/mock/${sku}?utm_source=dealscoutai`,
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
  merchant: keyof typeof MERCHANT_URL_PATTERNS;
  sku: string;
  price: number;
  country?: CountryCode;
  discountPct?: number;
  shipping?: string;
  deliveryEstimate?: string;
  inStock?: boolean;
  rating?: number;
  reviewCount?: number;
};

function makeOffer(spec: OfferSpec): Offer {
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
    affiliateUrl: MERCHANT_URL_PATTERNS[spec.merchant](spec.sku, country),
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
    offers: spec.offers.map(makeOffer),
    trendScore: spec.trendScore,
  };
}

const IMG = {
  earbuds: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800",
  laptop: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
  kettlebell: "https://images.unsplash.com/photo-1517963628607-235ccdd5476c?w=800",
  phone: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800",
  monitor: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
  fan: "https://images.unsplash.com/photo-1594813873171-8a6f2b9296e2?w=800",
  purifier: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800",
  jacket: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
  shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
  serum: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800",
  hairdryer: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=800",
  keyboard: "https://images.unsplash.com/photo-1595225476474-89306b6e1bd0?w=800",
  controller: "https://images.unsplash.com/photo-1592840062661-a5a7f78e2056?w=800",
  stroller: "https://images.unsplash.com/photo-1591370874773-6702e8f12fd8?w=800",
  dashcam: "https://images.unsplash.com/photo-1600661653561-629509216228?w=800",
  airfryer: "https://images.unsplash.com/photo-1648146549277-89cba6357bbb?w=800",
  smartplug: "https://images.unsplash.com/photo-1558002038-1055907df827?w=800",
  backpack: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
  treadmill: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800",
  fridge: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800",
  espresso: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=800",
};

export const mockProducts: Product[] = [
  mk({
    id: "p1", slug: "aurawave-pro-earbuds", title: "AuraWave Pro Wireless Earbuds", brand: "AuraWave",
    modelNumber: "AW-EB-200", category: "Electronics", categorySlug: "electronics", image: IMG.earbuds,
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
    modelNumber: "NM-A13-2026", category: "Laptops", categorySlug: "laptops", image: IMG.laptop,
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
    category: "Fitness", categorySlug: "fitness", image: IMG.kettlebell,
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
    modelNumber: "PX-200", category: "Mobile phones", categorySlug: "mobile-phones", image: IMG.phone,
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
    modelNumber: "ZN-12P", category: "Mobile phones", categorySlug: "mobile-phones", image: IMG.phone,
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
    modelNumber: "PV-27U", category: "Electronics", categorySlug: "electronics", image: IMG.monitor,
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
    category: "Home appliances", categorySlug: "home-appliances", image: IMG.fan,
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
    modelNumber: "AP-RO7", category: "Home appliances", categorySlug: "home-appliances", image: IMG.purifier,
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
    category: "Fashion", categorySlug: "fashion", image: IMG.jacket,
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
    modelNumber: "ST-RUN3", category: "Fashion", categorySlug: "fashion", image: IMG.shoes,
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
    category: "Beauty", categorySlug: "beauty", image: IMG.serum,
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
    modelNumber: "PG-HD500", category: "Beauty", categorySlug: "beauty", image: IMG.hairdryer,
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
    modelNumber: "NS-K87", category: "Gaming", categorySlug: "gaming", image: IMG.keyboard,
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
    category: "Gaming", categorySlug: "gaming", image: IMG.controller,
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
    modelNumber: "CN-S300", category: "Baby products", categorySlug: "baby-products", image: IMG.stroller,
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
    modelNumber: "DG-4K2", category: "Automotive", categorySlug: "automotive", image: IMG.dashcam,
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
    modelNumber: "CL-AF5", category: "Kitchen", categorySlug: "kitchen", image: IMG.airfryer,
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
    modelNumber: "BM-ES15", category: "Kitchen", categorySlug: "kitchen", image: IMG.espresso,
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
    category: "Smart home", categorySlug: "smart-home", image: IMG.smartplug,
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
    modelNumber: "VG-40L", category: "Travel accessories", categorySlug: "travel-accessories", image: IMG.backpack,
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
    modelNumber: "VX-G15", category: "Laptops", categorySlug: "laptops", image: IMG.laptop,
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
    modelNumber: "PF-T900", category: "Fitness", categorySlug: "fitness", image: IMG.treadmill,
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
    category: "Home appliances", categorySlug: "home-appliances", image: IMG.fridge,
    specs: [
      { group: "Capacity", attribute: "Volume", value: "50 litres" },
      { group: "Efficiency", attribute: "Energy rating", value: "4-star" },
      { group: "Design", attribute: "Use case", value: "Dorm room, office, bar" },
    ],
    offers: [{ merchant: "Amazon", sku: "B0MOCKFK50L", price: 7499, discountPct: 19, rating: 4.2, reviewCount: 1120 }],
    trendScore: 41,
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

// Cheapest offer for a given country; falls back to the cheapest offer
// overall (any country) if nothing is listed for that country yet — most
// products only have India + a couple of markets populated so far.
export function lowestOfferFor(product: Product, country: CountryCode = "IN"): Offer {
  const inCountry = product.offers.filter((o) => o.country === country);
  const pool = inCountry.length > 0 ? inCountry : product.offers;
  return [...pool].sort((a, b) => a.price - b.price)[0];
}

export function offersForCountry(product: Product, country: CountryCode): Offer[] {
  const inCountry = product.offers.filter((o) => o.country === country);
  return inCountry.length > 0 ? inCountry : product.offers;
}
