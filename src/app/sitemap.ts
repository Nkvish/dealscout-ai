import type { MetadataRoute } from "next";
import { getAllBrands, getAllProducts, lowestOfferFor } from "@/lib/mock-data";
import { BEST_LISTS, BUYING_GUIDES } from "@/lib/editorial/guidesAndLists";
import { SITE_URL } from "@/lib/seo/site";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/trending", priority: 0.9, changeFrequency: "daily" },
  { path: "/best", priority: 0.85, changeFrequency: "weekly" },
  { path: "/guides", priority: 0.8, changeFrequency: "weekly" },
  { path: "/brands", priority: 0.7, changeFrequency: "weekly" },
  { path: "/compare", priority: 0.6, changeFrequency: "weekly" },
  { path: "/price-alerts", priority: 0.5, changeFrequency: "monthly" },
  { path: "/newsletter", priority: 0.5, changeFrequency: "monthly" },
  { path: "/search", priority: 0.3, changeFrequency: "weekly" },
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
  const brands = getAllBrands();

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

  const brandEntries: MetadataRoute.Sitemap = brands.map((b) => ({
    url: `${SITE_URL}/brand/${b.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const bestEntries: MetadataRoute.Sitemap = BEST_LISTS.map((b) => ({
    url: `${SITE_URL}/best/${b.slug}`,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const guideEntries: MetadataRoute.Sitemap = BUYING_GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    changeFrequency: "monthly",
    priority: 0.75,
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

  return [
    ...staticEntries,
    ...categoryEntries,
    ...brandEntries,
    ...bestEntries,
    ...guideEntries,
    ...productEntries,
  ];
}
