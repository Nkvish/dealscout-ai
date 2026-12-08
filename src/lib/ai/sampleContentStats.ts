import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";
import { AiContentType, GeneratedContent } from "./types";
import { AiContentType as PrismaAiContentType } from "@prisma/client";

const SAMPLE_FILE = "ai-content.sample.json";
const LOCAL_OVERRIDES_FILE = "ai-content.local.json";

export async function readSampleContent(): Promise<Record<string, GeneratedContent[]>> {
  const base = readLocalJson<Record<string, GeneratedContent[]>>(SAMPLE_FILE, {});
  const prisma = getPrisma();

  if (prisma) {
    try {
      const rows = await prisma.aiContent.findMany();
      if (rows.length > 0) {
        const fromDb: Record<string, GeneratedContent[]> = { ...base };
        const grouped = new Map<string, GeneratedContent[]>();
        for (const r of rows) {
          const list = grouped.get(r.productSlug) ?? [];
          list.push({
            type: r.type as AiContentType,
            content: r.content,
            generatedAt: r.generatedAt.toISOString(),
            isApproved: r.isApproved,
            flaggedForReview: r.flaggedForReview,
            flagReasons: Array.isArray(r.flagReasons) ? (r.flagReasons as string[]) : [],
          });
          grouped.set(r.productSlug, list);
        }
        for (const [slug, items] of grouped.entries()) {
          fromDb[slug] = items;
        }
        return fromDb;
      }
    } catch {
      // fallback
    }
  }

  const overrides = readLocalJson<Record<string, GeneratedContent[]>>(LOCAL_OVERRIDES_FILE, {});
  return { ...base, ...overrides };
}

export async function saveProductContentOverride(
  slug: string,
  items: GeneratedContent[],
  approvedBy?: string
): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const product = await prisma.product.findUnique({ where: { slug } });
      for (const item of items) {
        await prisma.aiContent.upsert({
          where: {
            productSlug_type: {
              productSlug: slug,
              type: item.type as PrismaAiContentType,
            },
          },
          update: {
            content: item.content,
            isApproved: item.isApproved,
            flaggedForReview: item.flaggedForReview,
            flagReasons: item.flagReasons,
            approvedBy: item.isApproved ? approvedBy : null,
          },
          create: {
            productId: product?.id,
            productSlug: slug,
            type: item.type as PrismaAiContentType,
            content: item.content,
            isApproved: item.isApproved,
            flaggedForReview: item.flaggedForReview,
            flagReasons: item.flagReasons,
            approvedBy: item.isApproved ? approvedBy : null,
          },
        });
      }
      return;
    } catch {
      // fallback
    }
  }

  const overrides = readLocalJson<Record<string, GeneratedContent[]>>(LOCAL_OVERRIDES_FILE, {});
  overrides[slug] = items;
  writeLocalJson(LOCAL_OVERRIDES_FILE, overrides);
}

export async function contentStats() {
  const data = await readSampleContent();
  const products = Object.keys(data);
  const allItems = products.flatMap((slug) => data[slug]);
  return {
    productsWithContent: products.length,
    totalItems: allItems.length,
    flaggedItems: allItems.filter((i) => i.flaggedForReview).length,
    approvedItems: allItems.filter((i) => i.isApproved).length,
  };
}
