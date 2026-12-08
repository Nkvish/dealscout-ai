import { readClickEvents, readProductViews, readSearchQueries } from "./store";
import { estimateCommission, getCommissionRates } from "./commissionRates";
import { ClickEventRecord } from "./types";

export type DateRangeKey = "7d" | "30d" | "90d" | "all";

function cutoffForRange(range: DateRangeKey): number {
  const now = Date.now();
  switch (range) {
    case "7d":
      return now - 7 * 86400000;
    case "30d":
      return now - 30 * 86400000;
    case "90d":
      return now - 90 * 86400000;
    default:
      return 0;
  }
}

async function filterEvents(range: DateRangeKey, countryFilter?: string): Promise<ClickEventRecord[]> {
  const cutoff = cutoffForRange(range);
  const events = await readClickEvents();
  return events.filter((e) => {
    const ts = new Date(e.clickedAt).getTime();
    if (cutoff > 0 && ts < cutoff) return false;
    if (countryFilter && countryFilter !== "ALL" && e.country !== countryFilter) return false;
    return true;
  });
}

export async function revenueByStore(range: DateRangeKey = "all", countryFilter?: string) {
  const [events, rates] = await Promise.all([filterEvents(range, countryFilter), getCommissionRates()]);
  const byStore = new Map<string, { clicks: number; estRevenue: number }>();

  for (const e of events) {
    const cur = byStore.get(e.merchant) ?? { clicks: 0, estRevenue: 0 };
    cur.clicks += 1;
    cur.estRevenue += estimateCommission(e.merchant, e.price, rates);
    byStore.set(e.merchant, cur);
  }

  return Array.from(byStore.entries())
    .map(([store, v]) => ({
      store,
      clicks: v.clicks,
      estRevenue: Math.round(v.estRevenue),
    }))
    .sort((a, b) => b.clicks - a.clicks);
}

export async function revenueByCountry(range: DateRangeKey = "all") {
  const [events, rates] = await Promise.all([filterEvents(range), getCommissionRates()]);
  const byCountry = new Map<string, { clicks: number; estRevenue: number }>();

  for (const e of events) {
    const code = e.country || "IN";
    const cur = byCountry.get(code) ?? { clicks: 0, estRevenue: 0 };
    cur.clicks += 1;
    cur.estRevenue += estimateCommission(e.merchant, e.price, rates);
    byCountry.set(code, cur);
  }

  return Array.from(byCountry.entries())
    .map(([country, v]) => ({
      country,
      clicks: v.clicks,
      estRevenue: Math.round(v.estRevenue),
    }))
    .sort((a, b) => b.clicks - a.clicks);
}

export async function topProducts(limit = 5, range: DateRangeKey = "all", countryFilter?: string) {
  const events = await filterEvents(range, countryFilter);
  const byProduct = new Map<string, { title: string; clicks: number }>();

  for (const e of events) {
    const cur = byProduct.get(e.productSlug) ?? { title: e.productTitle, clicks: 0 };
    cur.clicks += 1;
    byProduct.set(e.productSlug, cur);
  }

  return Array.from(byProduct.entries())
    .map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit);
}

export async function topCategories(limit = 5, range: DateRangeKey = "all", countryFilter?: string) {
  const events = await filterEvents(range, countryFilter);
  const byCategory = new Map<string, number>();

  for (const e of events) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + 1);
  }

  return Array.from(byCategory.entries())
    .map(([category, clicks]) => ({ category, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit);
}

export async function topSearchKeywords(limit = 5, range: DateRangeKey = "all") {
  const cutoff = cutoffForRange(range);
  const allQueries = await readSearchQueries();
  const queries = allQueries.filter((q) => {
    if (cutoff === 0) return true;
    return new Date(q.searchedAt).getTime() >= cutoff;
  });
  const byQuery = new Map<string, number>();

  for (const q of queries) {
    const key = q.query.toLowerCase();
    byQuery.set(key, (byQuery.get(key) ?? 0) + 1);
  }

  return Array.from(byQuery.entries())
    .map(([query, count]) => ({ query, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function totalClicks(range: DateRangeKey = "all", countryFilter?: string): Promise<number> {
  const events = await filterEvents(range, countryFilter);
  return events.length;
}

export async function totalViews(range: DateRangeKey = "all", countryFilter?: string): Promise<number> {
  const cutoff = cutoffForRange(range);
  const views = await readProductViews();
  return views.filter((v) => {
    const ts = new Date(v.viewedAt).getTime();
    if (cutoff > 0 && ts < cutoff) return false;
    if (countryFilter && countryFilter !== "ALL" && v.country !== countryFilter) return false;
    return true;
  }).length;
}
