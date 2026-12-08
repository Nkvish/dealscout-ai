import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";
import { ClickEventRecord, SearchQueryRecord } from "./types";

const CLICKS_FILE = "click-events.local.json";
const SEARCHES_FILE = "search-queries.local.json";
const VIEWS_FILE = "product-views.local.json";
const LINK_CHECKS_FILE = "link-checks.local.json";
const FEED_LOGS_FILE = "feed-logs.local.json";

export type ProductViewRecord = {
  productSlug: string;
  country: string;
  viewedAt: string;
};

export type LinkCheckRecord = {
  merchant: string;
  sampleUrl: string;
  ok: boolean;
  statusCode?: number;
  checkedAt: string;
  note?: string;
};

export type FeedLogRecord = {
  id: string;
  jobType: "price-refresh" | "trend-refresh" | "broken-link-check";
  merchant: string;
  status: "success" | "mock" | "error";
  message: string;
  ranAt: string;
};

export async function appendClickEvent(event: ClickEventRecord) {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.clickEvent.create({
        data: {
          productSlug: event.productSlug,
          productTitle: event.productTitle,
          category: event.category,
          merchant: event.merchant,
          price: event.price,
          country: event.country,
          clickedAt: new Date(event.clickedAt),
        },
      });
      return;
    } catch {
      // fall back to local JSON if DB isn't migrated yet
    }
  }
  const events = readLocalJson<ClickEventRecord[]>(CLICKS_FILE, []);
  events.push(event);
  writeLocalJson(CLICKS_FILE, events);
}

export async function readClickEvents(): Promise<ClickEventRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.clickEvent.findMany({ orderBy: { clickedAt: "asc" } });
      return rows.map((r) => ({
        productSlug: r.productSlug,
        productTitle: r.productTitle,
        category: r.category,
        merchant: r.merchant,
        price: r.price,
        country: r.country ?? "IN",
        clickedAt: r.clickedAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<ClickEventRecord[]>(CLICKS_FILE, []);
}

export async function appendSearchQuery(record: SearchQueryRecord) {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.searchQueryLog.create({
        data: {
          query: record.query,
          resultCount: record.resultCount,
          searchedAt: new Date(record.searchedAt),
        },
      });
      return;
    } catch {
      // fallback
    }
  }
  const queries = readLocalJson<SearchQueryRecord[]>(SEARCHES_FILE, []);
  queries.push(record);
  writeLocalJson(SEARCHES_FILE, queries);
}

export async function readSearchQueries(): Promise<SearchQueryRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.searchQueryLog.findMany({ orderBy: { searchedAt: "asc" } });
      return rows.map((r) => ({
        query: r.query,
        resultCount: r.resultCount,
        searchedAt: r.searchedAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<SearchQueryRecord[]>(SEARCHES_FILE, []);
}

export async function appendProductView(record: ProductViewRecord) {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.productViewEvent.create({
        data: {
          productSlug: record.productSlug,
          country: record.country,
          viewedAt: new Date(record.viewedAt),
        },
      });
      return;
    } catch {
      // fallback
    }
  }
  const views = readLocalJson<ProductViewRecord[]>(VIEWS_FILE, []);
  views.push(record);
  writeLocalJson(VIEWS_FILE, views.slice(-2000));
}

export async function readProductViews(): Promise<ProductViewRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.productViewEvent.findMany({
        orderBy: { viewedAt: "desc" },
        take: 2000,
      });
      return rows.map((r) => ({
        productSlug: r.productSlug,
        country: r.country,
        viewedAt: r.viewedAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<ProductViewRecord[]>(VIEWS_FILE, []);
}

export async function readLinkChecks(): Promise<LinkCheckRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "link_checks" } });
      if (row && Array.isArray(row.value)) {
        return row.value as LinkCheckRecord[];
      }
    } catch {
      // fallback
    }
  }
  return readLocalJson<LinkCheckRecord[]>(LINK_CHECKS_FILE, []);
}

export async function saveLinkChecks(checks: LinkCheckRecord[]) {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "link_checks" },
        update: { value: checks as unknown as object },
        create: { key: "link_checks", value: checks as unknown as object },
      });
      return;
    } catch {
      // fallback
    }
  }
  writeLocalJson(LINK_CHECKS_FILE, checks);
}

export async function readFeedLogs(): Promise<FeedLogRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.feedJobLog.findMany({
        orderBy: { ranAt: "desc" },
        take: 100,
      });
      return rows.map((r) => ({
        id: r.id,
        jobType: r.jobType as FeedLogRecord["jobType"],
        merchant: r.merchant,
        status: r.status as FeedLogRecord["status"],
        message: r.message,
        ranAt: r.ranAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<FeedLogRecord[]>(FEED_LOGS_FILE, []);
}

export async function appendFeedLog(entry: Omit<FeedLogRecord, "id" | "ranAt">) {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.feedJobLog.create({
        data: {
          jobType: entry.jobType,
          merchant: entry.merchant,
          status: entry.status,
          message: entry.message,
        },
      });
      return;
    } catch {
      // fallback
    }
  }
  const logs = readLocalJson<FeedLogRecord[]>(FEED_LOGS_FILE, []);
  logs.unshift({
    ...entry,
    id: `fl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ranAt: new Date().toISOString(),
  });
  writeLocalJson(FEED_LOGS_FILE, logs.slice(0, 100));
}
