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

function applyAmazonPartnerTag(url: string): string {
  const tag = process.env.AMAZON_PARTNER_TAG?.trim();
  if (!tag) return url;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("amazon.")) {
      parsed.searchParams.set("tag", tag);
      return parsed.toString();
    }
  } catch {
    // keep raw url if invalid
  }
  return url;
}

function applyOfferOverrides(offers: Offer[], ov?: ProductOverride): Offer[] {
  const targetMerchant = ov?.customAffiliateMerchant || "Amazon";
  return offers.map((o) => {
    if (ov?.customAffiliateUrl && o.merchant === targetMerchant) {
      return { ...o, affiliateUrl: ov.customAffiliateUrl };
    }
    if (o.merchant === "Amazon") {
      return { ...o, affiliateUrl: applyAmazonPartnerTag(o.affiliateUrl) };
    }
    return o;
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

export async function getManagedProducts(includeArchived = false): Promise<Product[]> {
  const store = await readCatalogOverrides();
  const combined = [...getAllProducts(), ...store.customProducts];
  return combined
    .map((p): Product | null => {
      const ov = store.overrides[p.slug];
      if (ov?.removed) return null;
      const status = ov?.status ?? p.status ?? "PUBLISHED";
      if (!includeArchived && status === "ARCHIVED") return null;
      return {
        ...p,
        title: ov?.title ?? p.title,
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
