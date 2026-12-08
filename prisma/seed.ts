// Seeds PostgreSQL from src/lib/mock-data.ts and data/ai-content.sample.json.
// Run: npx tsx prisma/seed.ts
import { readFileSync, existsSync } from "fs";
import path from "path";

try {
  process.loadEnvFile?.(".env.local");
} catch {}
try {
  process.loadEnvFile?.(".env");
} catch {}

import { getPrisma } from "../src/lib/db";
import { getAllProducts, slugifyBrand } from "../src/lib/mock-data";
import { ALL_CATEGORIES } from "../src/lib/categories";
import { affiliateAdapters } from "../src/lib/affiliates";
import { GeneratedContent } from "../src/lib/ai/types";
import { AiContentType } from "@prisma/client";

async function main() {
  const prisma = getPrisma();
  if (!prisma) {
    throw new Error("DATABASE_URL is not set. Set DATABASE_URL in .env before running seed.");
  }

  console.log("Seeding categories...");
  for (const cat of ALL_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { name: cat.name, slug: cat.slug },
    });
  }

  console.log("Seeding merchants & affiliate programs...");
  const merchantMap = new Map<string, string>();
  for (const adapter of affiliateAdapters) {
    const merchant = await prisma.merchant.upsert({
      where: { name: adapter.merchantName },
      update: {},
      create: { name: adapter.merchantName },
    });
    merchantMap.set(adapter.merchantName, merchant.id);

    const existingProg = await prisma.affiliateProgram.findFirst({
      where: { merchantId: merchant.id },
    });
    if (!existingProg) {
      await prisma.affiliateProgram.create({
        data: {
          merchantId: merchant.id,
          name: `${adapter.merchantName} Affiliate`,
          trackingIdEnv: `${adapter.merchantName.toUpperCase().replace(/\s+/g, "_")}_AFFILIATE_ID`,
          isActive: adapter.isConfigured(),
        },
      });
    }
  }

  const aiSamplePath = path.join(process.cwd(), "data", "ai-content.sample.json");
  const aiSample: Record<string, GeneratedContent[]> = existsSync(aiSamplePath)
    ? (JSON.parse(readFileSync(aiSamplePath, "utf-8")) as Record<string, GeneratedContent[]>)
    : {};

  const products = getAllProducts();
  console.log(`Seeding ${products.length} products...`);

  for (const p of products) {
    const brandSlug = slugifyBrand(p.brand);
    const brand = await prisma.brand.upsert({
      where: { slug: brandSlug },
      update: { name: p.brand },
      create: { name: p.brand, slug: brandSlug },
    });

    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: p.categorySlug },
    });

    const dbProduct = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        brandId: brand.id,
        categoryId: category.id,
        modelNumber: p.modelNumber,
        trendScore: p.trendScore,
        isSponsored: Boolean(p.isSponsored),
        status: "PUBLISHED",
      },
      create: {
        title: p.title,
        slug: p.slug,
        brandId: brand.id,
        categoryId: category.id,
        modelNumber: p.modelNumber,
        trendScore: p.trendScore,
        isSponsored: Boolean(p.isSponsored),
        status: "PUBLISHED",
      },
    });

    // Replace specs cleanly
    await prisma.productSpecification.deleteMany({ where: { productId: dbProduct.id } });
    if (p.specs.length > 0) {
      await prisma.productSpecification.createMany({
        data: p.specs.map((s) => ({
          productId: dbProduct.id,
          group: s.group,
          attribute: s.attribute,
          value: s.value,
        })),
      });
    }

    // Seed images if missing
    const imgCount = await prisma.productImage.count({ where: { productId: dbProduct.id } });
    if (imgCount === 0 && p.images.length > 0) {
      await prisma.productImage.createMany({
        data: p.images.map((url, idx) => ({
          productId: dbProduct.id,
          url,
          altText: p.title,
          isPrimary: idx === 0,
        })),
      });
    }

    // Seed offers & price history if none exist yet
    const offerCount = await prisma.offer.count({ where: { productId: dbProduct.id } });
    if (offerCount === 0) {
      for (const o of p.offers) {
        const merchantId = merchantMap.get(o.merchant);
        if (!merchantId) continue;

        const createdOffer = await prisma.offer.create({
          data: {
            productId: dbProduct.id,
            merchantId,
            price: o.price,
            currency: o.currency,
            discountPct: o.discountPct,
            shippingInfo: o.shipping,
            deliveryEstimate: o.deliveryEstimate,
            inStock: o.inStock,
            country: o.country,
          },
        });

        if (o.priceHistory.length > 0) {
          await prisma.priceHistory.createMany({
            data: o.priceHistory.map((pt) => ({
              productId: dbProduct.id,
              offerId: createdOffer.id,
              price: pt.price,
              recordedAt: new Date(pt.date),
            })),
          });
        }
      }
    }

    // Seed AI content cache
    const aiItems = aiSample[p.slug] ?? [];
    for (const item of aiItems) {
      await prisma.aiContent.upsert({
        where: {
          productSlug_type: {
            productSlug: p.slug,
            type: item.type as AiContentType,
          },
        },
        update: {
          productId: dbProduct.id,
        },
        create: {
          productId: dbProduct.id,
          productSlug: p.slug,
          type: item.type as AiContentType,
          content: item.content,
          isApproved: Boolean(item.isApproved),
          flaggedForReview: Boolean(item.flaggedForReview),
          flagReasons: item.flagReasons,
        },
      });
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    const prisma = getPrisma();
    await prisma?.$disconnect();
  });
