export type CategoryInfo = {
  name: string;
  slug: string;
  description: string;
};

// All 13 core categories specified for DealScout AI.
export const ALL_CATEGORIES: CategoryInfo[] = [
  { name: "Electronics", slug: "electronics", description: "Audio, headphones, speakers, cameras, and everyday tech." },
  { name: "Mobile phones", slug: "mobile-phones", description: "Smartphones, 5G flagships, and budget daily drivers." },
  { name: "Laptops", slug: "laptops", description: "Ultrabooks, creator notebooks, and work-from-home machines." },
  { name: "Home appliances", slug: "home-appliances", description: "Air purifiers, vacuums, cooling, and laundry essentials." },
  { name: "Fashion", slug: "fashion", description: "Apparel, footwear, luggage, and everyday accessories." },
  { name: "Beauty", slug: "beauty", description: "Skincare, grooming tools, and personal care devices." },
  { name: "Fitness", slug: "fitness", description: "Smartwatches, wearables, home gym gear, and recovery." },
  { name: "Gaming", slug: "gaming", description: "Consoles, controllers, monitors, and peripherals." },
  { name: "Baby products", slug: "baby-products", description: "Monitors, strollers, bottle warmers, and nursery essentials." },
  { name: "Automotive", slug: "automotive", description: "Dash cams, tire inflators, racks, and car accessories." },
  { name: "Kitchen", slug: "kitchen", description: "Air fryers, espresso machines, cookware, and appliances." },
  { name: "Smart home", slug: "smart-home", description: "Smart speakers, locks, lighting, and home automation." },
  { name: "Travel accessories", slug: "travel-accessories", description: "GaN chargers, adapters, power banks, and carry-ons." },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return ALL_CATEGORIES.find((c) => c.slug === slug);
}
