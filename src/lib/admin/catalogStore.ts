import { CountryCode, isCountryCode } from "@/lib/countries";
import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";
import { getAllProducts } from "@/lib/mock-data";
import { Offer, Product, ProductStatus } from "@/lib/types";

const OVERRIDES_FILE = "catalog-overrides.local.json";
const COLLECTIONS_FILE = "collections.local.json";
const AUDIT_FILE = "audit-logs.local.json";

export type ProductOverride = {
  status?: ProductStatus;
  isSponsored?: boolean;
  title?: string;
  trendScore?: number;
  removed?: boolean;
  customAffiliateUrl?: string;
  customAffiliateMerchant?: string;
  customImageUrl?: string;
  customPrice?: number;
};

export type CatalogOverridesStore = {
  customProducts: Product[];
  overrides: Record<string, ProductOverride>;
};

export type ManualCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  productSlugs: string[];
  createdAt: string;
};

export type AuditLogEntry = {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  detail?: string;
  createdAt: string;
};

const DEFAULT_COLLECTIONS: ManualCollection[] = [
  {
    id: "col-1",
    slug: "work-from-home-essentials",
    title: "Work From Home Essentials",
    description: "Curated laptops, noise-cancelling audio, and travel-ready chargers.",
    productSlugs: ["aurawave-pro-earbuds", "nimbus-air-13-laptop"],
    createdAt: "2026-09-01T00:00:00.000Z",
  },
];

function applyMerchantTracking(merchant: string, url: string): string {
  try {
    const parsed = new URL(url);
    if (merchant === "Amazon") {
      const tag = process.env.AMAZON_PARTNER_TAG?.trim();
      if (tag && parsed.hostname.includes("amazon.")) {
        parsed.searchParams.set("tag", tag);
        return parsed.toString();
      }
    }
    if (merchant === "noon") {
      const noonId = process.env.NOON_AFFILIATE_ID?.trim();
      if (noonId && parsed.hostname.includes("noon.")) {
        parsed.searchParams.set("utm_source", noonId);
        return parsed.toString();
      }
    }
  } catch {
    // keep raw url if invalid
  }
  return url;
}

function applyOfferOverrides(offers: Offer[], ov?: ProductOverride): Offer[] {
  const targetMerchant = ov?.customAffiliateMerchant || "Amazon";
  return offers.map((o) => {
    const updatedPrice =
      typeof ov?.customPrice === "number" && ov.customPrice > 0 && o.merchant === targetMerchant
        ? ov.customPrice
        : o.price;

    if (ov?.customAffiliateUrl && o.merchant === targetMerchant) {
      return { ...o, price: updatedPrice, affiliateUrl: ov.customAffiliateUrl };
    }
    return { ...o, affiliateUrl: applyMerchantTracking(o.merchant, o.affiliateUrl) };
  });
}

export async function readCatalogOverrides(): Promise<CatalogOverridesStore> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "catalog_overrides" } });
      if (row && typeof row.value === "object" && row.value !== null) {
        const val = row.value as Partial<CatalogOverridesStore>;
        return {
          customProducts: val.customProducts ?? [],
          overrides: val.overrides ?? {},
        };
      }
    } catch {
      // fallback
    }
  }
  return readLocalJson<CatalogOverridesStore>(OVERRIDES_FILE, {
    customProducts: [],
    overrides: {},
  });
}

export async function writeCatalogOverrides(store: CatalogOverridesStore): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "catalog_overrides" },
        update: { value: store as unknown as object },
        create: { key: "catalog_overrides", value: store as unknown as object },
      });
      return;
    } catch {
      // fallback
    }
  }
  writeLocalJson(OVERRIDES_FILE, store);
}

async function loadDatabaseProducts(): Promise<Product[]> {
  const prisma = getPrisma();
  if (!prisma) return [];
  try {
    const rows = await prisma.product.findMany({
      include: {
        brand: true,
        category: true,
        images: true,
        specifications: true,
        offers: {
          include: {
            merchant: true,
            affiliateLink: true,
            priceHistory: { orderBy: { recordedAt: "asc" }, take: 10 },
          },
        },
      },
      orderBy: { trendScore: "desc" },
    });

    return rows
      .filter((r) => r.offers.length > 0)
      .map((r): Product => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        brand: r.brand?.name || "Featured",
        modelNumber: r.modelNumber ?? undefined,
        category: r.category.name,
        categorySlug: r.category.slug,
        images: r.images.length > 0 ? r.images.map((img) => img.url) : [r.title],
        specs:
          r.specifications.length > 0
            ? r.specifications.map((s) => ({
                group: s.group || "General",
                attribute: s.attribute,
                value: s.value,
              }))
            : [{ group: "General", attribute: "Brand", value: r.brand?.name || "Featured" }],
        trendScore: Math.round(r.trendScore),
        isSponsored: r.isSponsored,
        status: r.status as ProductStatus,
        offers: r.offers.map((o) => {
          const cCode: CountryCode = isCountryCode(o.country) ? o.country : "IN";
          return {
            id: o.id,
            merchant: o.merchant.name,
            merchantLogo: o.merchant.name.toLowerCase().replace(/\s+/g, "-"),
            price: Number(o.price),
            currency: o.currency,
            country: cCode,
            discountPct: o.discountPct ?? undefined,
            shipping: o.shippingInfo || "Standard",
            deliveryEstimate: o.deliveryEstimate ?? undefined,
            inStock: o.inStock,
            affiliateUrl:
              o.affiliateLink?.deepLink ||
              `https://www.google.com/search?q=${encodeURIComponent(r.title)}`,
            lastUpdated: o.lastUpdated.toISOString(),
            priceHistory:
              o.priceHistory.length > 0
                ? o.priceHistory.map((pt) => ({
                    date: pt.recordedAt.toISOString().slice(0, 10),
                    price: Number(pt.price),
                  }))
                : [{ date: o.lastUpdated.toISOString().slice(0, 10), price: Number(o.price) }],
          };
        }),
      }));
  } catch {
    return [];
  }
}

export async function getManagedProducts(includeArchived = false): Promise<Product[]> {
  const [store, dbProducts] = await Promise.all([readCatalogOverrides(), loadDatabaseProducts()]);
  // Prefer DB rows when present for a slug, otherwise include mock/custom catalog items
  const bySlug = new Map<string, Product>();
  for (const p of getAllProducts()) bySlug.set(p.slug, p);
  for (const p of store.customProducts) bySlug.set(p.slug, p);
  for (const p of dbProducts) bySlug.set(p.slug, p);

  const combined = Array.from(bySlug.values());
  return combined
    .map((p): Product | null => {
      const ov = store.overrides[p.slug];
      if (ov?.removed) return null;
      const status = ov?.status ?? p.status ?? "PUBLISHED";
      if (!includeArchived && status === "ARCHIVED") return null;
      return {
        ...p,
        title: ov?.title ?? p.title,
        images: ov?.customImageUrl ? [ov.customImageUrl] : p.images,
        trendScore: ov?.trendScore ?? p.trendScore,
        isSponsored: ov?.isSponsored ?? p.isSponsored ?? false,
        status,
        offers: applyOfferOverrides(p.offers, ov),
      };
    })
    .filter((p): p is Product => p !== null);
}

export async function readCollections(): Promise<ManualCollection[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "manual_collections" } });
      if (row && Array.isArray(row.value)) {
        return row.value as ManualCollection[];
      }
    } catch {
      // fallback
    }
  }
  return readLocalJson<ManualCollection[]>(COLLECTIONS_FILE, DEFAULT_COLLECTIONS);
}

export async function writeCollections(collections: ManualCollection[]): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "manual_collections" },
        update: { value: collections as unknown as object },
        create: { key: "manual_collections", value: collections as unknown as object },
      });
      return;
    } catch {
      // fallback
    }
  }
  writeLocalJson(COLLECTIONS_FILE, collections);
}

export async function appendAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.adminAuditLog.create({
        data: {
          actor: entry.actor,
          action: entry.action,
          entity: entry.entity,
          entityId: entry.entityId,
          detail: entry.detail,
        },
      });
      return;
    } catch {
      // fallback
    }
  }
  const logs = readLocalJson<AuditLogEntry[]>(AUDIT_FILE, []);
  logs.unshift({
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  });
  writeLocalJson(AUDIT_FILE, logs.slice(0, 200));
}

export async function readAuditLogs(): Promise<AuditLogEntry[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.adminAuditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return rows.map((r) => ({
        id: r.id,
        actor: r.actor,
        action: r.action,
        entity: r.entity,
        entityId: r.entityId ?? undefined,
        detail: r.detail ?? undefined,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<AuditLogEntry[]>(AUDIT_FILE, []);
}
