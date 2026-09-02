import type { MetadataRoute } from "next";
import { getAllProducts, lowestOfferFor } from "@/lib/mock-data";
import { SITE_URL } from "@/lib/seo/site";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/trending", priority: 0.9, changeFrequency: "daily" },
  { path: "/search", priority: 0.3, changeFrequency: "weekly" },
  { path: "/compare", priority: 0.5, changeFrequency: "weekly" },
  { path: "/affiliate-disclosure", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookie-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/disclaimer", priority: 0.2, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const products = getAllProducts();
  const categorySlugs = Array.from(new Set(products.map((p) => p.categorySlug)));

  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
    url: `${SITE_URL}/category/${slug}`,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((p) => {
    const history = lowestOfferFor(p).priceHistory;
    return {
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: history[history.length - 1]?.date,
      changeFrequency: "daily",
      priority: 0.7,
    };
  });

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
