import { getAllProducts } from "@/lib/mock-data";
import { Product } from "@/lib/types";

export type BestListDef = {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  year: number;
  intro: string;
  criteria: string[];
  matchFilter?: (p: Product) => boolean;
};

export type BuyingGuideDef = {
  slug: string;
  title: string;
  categorySlug: string;
  readTime: string;
  summary: string;
  checklist: { heading: string; detail: string }[];
  avoidMistakes: string[];
};

export const BEST_LISTS: BestListDef[] = [
  {
    slug: "best-wireless-earbuds-2026",
    title: "Best Wireless Earbuds & Audio 2026",
    subtitle: "Top-rated earbuds and headphones compared by verified specs, battery life, and live store prices.",
    categorySlug: "electronics",
    year: 2026,
    intro:
      "We compare active noise cancellation, battery stamina, Bluetooth codecs, and verified merchant pricing across top audio gear so you never overpay.",
    criteria: [
      "Battery endurance per charge and with charging case",
      "Noise cancellation and multipoint Bluetooth support",
      "Verified customer ratings across multiple affiliate stores",
    ],
  },
  {
    slug: "best-smartphones-2026",
    title: "Best Mobile Phones to Buy in 2026",
    subtitle: "Flagship and mid-range phones ranked by display tech, camera specs, and lowest verified deal.",
    categorySlug: "mobile-phones",
    year: 2026,
    intro:
      "Compare flagship and value smartphones side-by-side with multi-store price tracking across Amazon, Flipkart, noon, and Walmart.",
    criteria: [
      "Display refresh rate and panel brightness",
      "Processor efficiency, storage, and charging wattage",
      "Multi-store stock availability and 60-day price history",
    ],
  },
  {
    slug: "best-laptops-2026",
    title: "Best Laptops for Work & Creators 2026",
    subtitle: "Ultrabooks and performance laptops compared on RAM, SSD speed, weight, and live pricing.",
    categorySlug: "laptops",
    year: 2026,
    intro:
      "Whether you prioritize all-day portability or creator workloads, compare verified laptop hardware specs and store discounts in one table.",
    criteria: [
      "Memory capacity, storage speed, and thermal headroom",
      "Port selection, display resolution, and battery life",
      "Current merchant discounts and warranty-backed sellers",
    ],
  },
  {
    slug: "best-kitchen-appliances-2026",
    title: "Best Kitchen Appliances 2026",
    subtitle: "Air fryers, espresso makers, and cookware sets compared across verified sellers.",
    categorySlug: "kitchen",
    year: 2026,
    intro:
      "Upgrading your kitchen pays off when you match capacity and wattage to your daily routine while buying at a verified price low.",
    criteria: [
      "Capacity, wattage, and build materials",
      "Cleanup convenience (dishwasher-safe parts)",
      "Multi-store pricing and shipping estimates",
    ],
  },
  {
    slug: "best-fitness-gear-2026",
    title: "Best Fitness Wearables & Home Gym Gear 2026",
    subtitle: "Smartwatches, bands, and home workout equipment compared by features and live offers.",
    categorySlug: "fitness",
    year: 2026,
    intro:
      "Track workouts, heart rate, and recovery accurately without paying full MSRP—compare verified offers from fitness and electronics retailers.",
    criteria: [
      "Sensor suite, GPS accuracy, and water resistance",
      "Battery days between charges",
      "Verified store discounts and delivery speed",
    ],
  },
  {
    slug: "best-gaming-gear-2026",
    title: "Best Gaming Gear & Peripherals 2026",
    subtitle: "Consoles, monitors, mice, and headsets compared on specs and live store deals.",
    categorySlug: "gaming",
    year: 2026,
    intro:
      "Low latency, high refresh rates, and ergonomic builds—compare gaming hardware across major retailers with transparent price trends.",
    criteria: [
      "Refresh rate, polling rate, or frame-rate capability",
      "Wired/wireless connectivity and compatibility",
      "Current store stock and discount percentage",
    ],
  },
];

export const BUYING_GUIDES: BuyingGuideDef[] = [
  {
    slug: "how-to-choose-wireless-earbuds",
    title: "How to Choose Wireless Earbuds Without Overpaying",
    categorySlug: "electronics",
    readTime: "4 min read",
    summary:
      "Codec support, ANC effectiveness, and case battery matter more than marketing wattage. Here is what to verify before clicking buy.",
    checklist: [
      {
        heading: "Check Bluetooth version & multipoint",
        detail: "Look for Bluetooth 5.3 or newer if you switch between a laptop and phone during the workday.",
      },
      {
        heading: "Separate earbud battery from case battery",
        detail: "6–8 hours on a single charge covers a long flight; 24–32 hours with the case covers a workweek.",
      },
      {
        heading: "Verify IP water-resistance rating",
        detail: "IPX4 handles light rain and sweat; IPX5 or IP55 gives extra peace of mind for outdoor runs.",
      },
    ],
    avoidMistakes: [
      "Buying solely on driver millimeter size—tuning and seal fit matter more.",
      "Ignoring return policies on in-ear hygiene items.",
    ],
  },
  {
    slug: "laptop-buying-guide-2026",
    title: "2026 Laptop Buying Guide: RAM, Storage & Display Checklist",
    categorySlug: "laptops",
    readTime: "5 min read",
    summary:
      "Avoid under-specced base models and compare real multi-store pricing before committing to an ultrabook or workstation.",
    checklist: [
      {
        heading: "Start at 16GB RAM for longevity",
        detail: "Many ultrabooks solder memory to the board, so 16GB keeps browsers, video calls, and productivity smooth for years.",
      },
      {
        heading: "Compare screen brightness and aspect ratio",
        detail: "300+ nits with 16:10 proportions makes spreadsheets and reading noticeably more comfortable.",
      },
      {
        heading: "Watch 60-day price history",
        detail: "Laptops rotate through 10–25% promotional cycles across Amazon, Flipkart, Croma, and Walmart.",
      },
    ],
    avoidMistakes: [
      "Confusing older generation CPUs on clearance with current-gen silicon.",
      "Overlooking USB-C Power Delivery and port availability.",
    ],
  },
  {
    slug: "smartphone-upgrade-guide",
    title: "When Is a Smartphone Actually Worth Upgrading?",
    categorySlug: "mobile-phones",
    readTime: "4 min read",
    summary:
      "Use verified display, battery, and storage specs—plus cross-store price tracking—to time your next phone upgrade.",
    checklist: [
      {
        heading: "Prioritize 120Hz OLED and storage tier",
        detail: "128GB fills fast with 4K video; compare 256GB offers across regional stores before picking.",
      },
      {
        heading: "Check fast-charging standards",
        detail: "Compare whether a charger is bundled or sold separately so you factor true total cost.",
      },
      {
        heading: "Compare regional unlocked listings",
        detail: "Prices vary widely across Amazon, Flipkart, noon, and Walmart depending on seasonal campaigns.",
      },
    ],
    avoidMistakes: [
      "Paying launch MSRP weeks before a predictable seasonal sale.",
      "Buying carrier-locked variants when unlocked models cost the same.",
    ],
  },
  {
    slug: "smart-home-kitchen-essentials",
    title: "Smart Home & Kitchen Appliances: What Specs Actually Matter",
    categorySlug: "kitchen",
    readTime: "4 min read",
    summary:
      "From air fryers to smart speakers, focus on capacity, ecosystem compatibility, and cleaning convenience.",
    checklist: [
      {
        heading: "Match appliance capacity to household size",
        detail: "A 4L–6L air fryer fits 2–4 servings cleanly without crowding airflow.",
      },
      {
        heading: "Verify smart ecosystem compatibility",
        detail: "Check Matter, Alexa, or Google Home support before adding smart locks or lighting.",
      },
      {
        heading: "Compare delivery estimates and warranty sellers",
        detail: "Authorized retailers on DealScout AI display stock status and shipping estimates side by side.",
      },
    ],
    avoidMistakes: [
      "Choosing proprietary consumables when standard sizes are available.",
      "Skipping voltage/plug compatibility checks when comparing cross-border listings.",
    ],
  },
];

export function getBestListBySlug(slug: string): BestListDef | undefined {
  return BEST_LISTS.find((b) => b.slug === slug);
}

export function getProductsForBestList(list: BestListDef): Product[] {
  const byCategory = getAllProducts().filter((p) => p.categorySlug === list.categorySlug);
  const filtered = list.matchFilter ? byCategory.filter(list.matchFilter) : byCategory;
  return [...filtered].sort((a, b) => b.trendScore - a.trendScore);
}

export function getBuyingGuideBySlug(slug: string): BuyingGuideDef | undefined {
  return BUYING_GUIDES.find((g) => g.slug === slug);
}
