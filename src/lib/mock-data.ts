import { Product } from "./types";

// Mock mode: this file stands in for real affiliate feeds/APIs.
// Swap for the adapters in src/lib/affiliates/* once real credentials exist.
// AI-generated fields below are illustrative placeholders written in the
// same "verified-attributes-only" style the real AI content engine must follow.

export const mockProducts: Product[] = [
  {
    id: "p1",
    slug: "aurawave-pro-earbuds",
    title: "AuraWave Pro Wireless Earbuds",
    brand: "AuraWave",
    modelNumber: "AW-EB-200",
    category: "Electronics",
    categorySlug: "electronics",
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800",
    ],
    specs: [
      { group: "Audio", attribute: "Driver size", value: "11mm dynamic" },
      { group: "Battery", attribute: "Playback (earbuds)", value: "8 hours" },
      { group: "Battery", attribute: "Playback (with case)", value: "32 hours" },
      { group: "Connectivity", attribute: "Bluetooth", value: "5.3" },
      { group: "Build", attribute: "Water resistance", value: "IPX5" },
    ],
    aiSummary:
      "Compact earbuds built around long battery life and active noise cancellation, aimed at commuters and gym users.",
    aiDescription:
      "The AuraWave Pro pairs an 11mm driver with active noise cancellation and an IPX5 rating, giving it a straightforward pitch: all-day battery life in a case small enough for a jacket pocket. Bluetooth 5.3 keeps the connection stable across rooms, and touch controls cover playback, calls, and ANC toggling without an app.",
    pros: ["32-hour total battery with case", "Stable Bluetooth 5.3 connection", "Sweat resistant (IPX5)"],
    cons: ["No wireless charging on base model", "ANC is average, not class-leading"],
    bestFor: "Daily commuters and gym-goers who prioritize battery life over premium ANC.",
    avoidIf: "You want studio-grade noise cancellation or wireless charging out of the box.",
    faqs: [
      { q: "Are these waterproof?", a: "They're IPX5 rated — sweat and light rain resistant, not submersible." },
      { q: "Do they support multipoint pairing?", a: "Yes, up to two devices simultaneously." },
    ],
    offers: [
      { id: "o1", merchant: "Amazon", merchantLogo: "amazon", price: 2499, currency: "INR", discountPct: 28, shipping: "Free", deliveryEstimate: "2 days", inStock: true, rating: 4.3, reviewCount: 12840, affiliateUrl: "https://www.amazon.in/dp/MOCK-AW200?tag=dealscoutai-21", lastUpdated: new Date().toISOString() },
      { id: "o2", merchant: "Flipkart", merchantLogo: "flipkart", price: 2599, currency: "INR", discountPct: 24, shipping: "Free", deliveryEstimate: "3 days", inStock: true, rating: 4.2, reviewCount: 8420, affiliateUrl: "https://www.flipkart.com/mock/aw200?affid=dealscoutai", lastUpdated: new Date().toISOString() },
    ],
    priceHistory: [
      { date: "2026-05-01", price: 2999 },
      { date: "2026-05-15", price: 2799 },
      { date: "2026-06-01", price: 2699 },
      { date: "2026-06-20", price: 2499 },
    ],
    trendScore: 87,
  },
  {
    id: "p2",
    slug: "nimbus-air-13-laptop",
    title: "Nimbus Air 13 Ultrabook",
    brand: "Nimbus",
    modelNumber: "NM-A13-2026",
    category: "Laptops",
    categorySlug: "laptops",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
    ],
    specs: [
      { group: "Display", attribute: "Screen", value: "13.3\" 2.8K OLED" },
      { group: "Performance", attribute: "Processor", value: "Latest-gen ARM, 8-core" },
      { group: "Performance", attribute: "RAM", value: "16GB" },
      { group: "Storage", attribute: "SSD", value: "512GB NVMe" },
      { group: "Battery", attribute: "Rated life", value: "18 hours" },
    ],
    aiSummary:
      "A thin-and-light ultrabook with an OLED display and long battery life, positioned against premium consumer laptops.",
    aiDescription:
      "The Nimbus Air 13 targets people who live in a browser and a handful of apps: a 2.8K OLED panel for text and video, an 8-core ARM chip that stays fast on battery, and a rated 18-hour runtime. At 1.1kg it's built for travel, though the 512GB SSD is fixed and non-upgradable.",
    pros: ["Excellent OLED display", "Genuinely long battery life", "Very light at 1.1kg"],
    cons: ["Storage not upgradable", "Only 2 USB-C ports"],
    bestFor: "Students and professionals who want portability and screen quality over raw GPU power.",
    avoidIf: "You need discrete graphics or more than two ports without a dongle.",
    faqs: [
      { q: "Can I upgrade the RAM or SSD later?", a: "No, both are soldered/fixed at purchase." },
      { q: "Does it run heavy creative software well?", a: "Fine for photo editing and light video work, not built for 3D rendering." },
    ],
    offers: [
      { id: "o3", merchant: "Amazon", merchantLogo: "amazon", price: 74999, currency: "INR", discountPct: 12, shipping: "Free", deliveryEstimate: "1 day", inStock: true, rating: 4.5, reviewCount: 3210, affiliateUrl: "https://www.amazon.in/dp/MOCK-NMA13?tag=dealscoutai-21", lastUpdated: new Date().toISOString() },
      { id: "o4", merchant: "Flipkart", merchantLogo: "flipkart", price: 76499, currency: "INR", discountPct: 10, shipping: "₹99", deliveryEstimate: "2 days", inStock: true, rating: 4.4, reviewCount: 1890, affiliateUrl: "https://www.flipkart.com/mock/nma13?affid=dealscoutai", lastUpdated: new Date().toISOString() },
    ],
    priceHistory: [
      { date: "2026-05-01", price: 82999 },
      { date: "2026-05-20", price: 79999 },
      { date: "2026-06-10", price: 76999 },
      { date: "2026-06-25", price: 74999 },
    ],
    trendScore: 74,
  },
  {
    id: "p3",
    slug: "kettlebell-pro-16kg",
    title: "IronCore Pro Kettlebell 16kg",
    brand: "IronCore",
    category: "Fitness",
    categorySlug: "fitness",
    images: [
      "https://images.unsplash.com/photo-1517963628607-235ccdd5476c?w=800",
    ],
    specs: [
      { group: "Build", attribute: "Material", value: "Powder-coated cast iron" },
      { group: "Build", attribute: "Weight", value: "16kg" },
      { group: "Design", attribute: "Handle", value: "Wide, textured grip" },
    ],
    aiSummary: "A single-piece cast iron kettlebell with a wide handle, aimed at home strength training.",
    aiDescription:
      "A no-frills 16kg cast iron kettlebell with a flat base for stability during floor exercises and a wide handle that accommodates two-handed swings. The powder coating resists chipping better than painted alternatives, which matters for a piece of equipment that gets dropped on concrete.",
    pros: ["Flat, stable base", "Wide handle fits two-handed grip", "Durable powder coating"],
    cons: ["Only sold as a single fixed weight", "Handle can feel wide for small hands"],
    bestFor: "Home strength training, swings, and floor-based kettlebell circuits.",
    avoidIf: "You have small hands and prefer a narrower competition-style handle.",
    faqs: [{ q: "Is this suitable for beginners?", a: "16kg is a common starting weight for men; beginners who are new to kettlebells may prefer 8-12kg." }],
    offers: [
      { id: "o5", merchant: "Amazon", merchantLogo: "amazon", price: 1899, currency: "INR", discountPct: 15, shipping: "Free", deliveryEstimate: "3 days", inStock: true, rating: 4.6, reviewCount: 640, affiliateUrl: "https://www.amazon.in/dp/MOCK-IC16?tag=dealscoutai-21", lastUpdated: new Date().toISOString() },
    ],
    priceHistory: [
      { date: "2026-06-01", price: 2199 },
      { date: "2026-06-15", price: 1999 },
      { date: "2026-06-28", price: 1899 },
    ],
    trendScore: 61,
  },
];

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

export function lowestOfferFor(product: Product) {
  return [...product.offers].sort((a, b) => a.price - b.price)[0];
}
