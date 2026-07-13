import { readClickEvents, readSearchQueries } from "./store";
import { estimateCommission } from "./commissionRates";

export function revenueByStore() {
  const events = readClickEvents();
  const byStore = new Map<string, { clicks: number; estRevenue: number }>();

  for (const e of events) {
    const cur = byStore.get(e.merchant) ?? { clicks: 0, estRevenue: 0 };
    cur.clicks += 1;
    cur.estRevenue += estimateCommission(e.merchant, e.price);
    byStore.set(e.merchant, cur);
  }

  return Array.from(byStore.entries()).map(([store, v]) => ({
    store,
    clicks: v.clicks,
    estRevenue: Math.round(v.estRevenue),
  }));
}

export function topProducts(limit = 5) {
  const events = readClickEvents();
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

export function topCategories(limit = 5) {
  const events = readClickEvents();
  const byCategory = new Map<string, number>();

  for (const e of events) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + 1);
  }

  return Array.from(byCategory.entries())
    .map(([category, clicks]) => ({ category, clicks }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit);
}

export function topSearchKeywords(limit = 5) {
  const queries = readSearchQueries();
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

export function totalClicks(): number {
  return readClickEvents().length;
}
