import { affiliateAdapters, getAdapter } from "@/lib/affiliates";
import { fetchFeedOffers, getConfiguredFeedSources } from "@/lib/affiliates/feedImporter";
import { generateAllContentForProduct } from "@/lib/ai/generateProductContent";
import { saveProductContentOverride } from "@/lib/ai/sampleContentStats";
import { readCatalogOverrides, writeCatalogOverrides } from "@/lib/admin/catalogStore";
import { CountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";
import { getPrisma } from "@/lib/db";
import { slugifyBrand } from "@/lib/mock-data";
import { appendFeedLog } from "@/lib/tracking/store";
import { fetchGoogleTrendsRss } from "@/lib/trends/googleTrendsRss";
import { readTrendConfig } from "@/lib/trends/sources";
import { Product } from "@/lib/types";
import {
  deactivatePriceAlert,
  readPriceAlerts,
  sendAlertConfirmationEmail,
} from "@/lib/userEngagement";
import { AiContentType } from "@prisma/client";
import { groupOffersIntoProducts, IncomingStoreOffer } from "./productMatcher";

export type AutoSyncSummary = {
  ranAt: string;
  countriesChecked: CountryCode[];
  trendsDiscovered: string[];
  offersFetched: number;
  productsUpserted: number;
  alertsTriggered: number;
  totalFeeds: number;
  feedOffset: number;
  nextOffset: number | null;
  mode: "postgres" | "local-fallback";
  notes: string[];
};

export async function runAutoSync(options?: {
  countries?: CountryCode[];
  maxKeywords?: number;
  feedOffset?: number;
  feedLimit?: number;
}): Promise<AutoSyncSummary> {
  const trendConfig = await readTrendConfig();
  const countries: CountryCode[] =
    options?.countries && options.countries.length > 0
      ? options.countries
      : [trendConfig.defaultCountry || DEFAULT_COUNTRY];

  const notes: string[] = [];
  const keywordSet = new Set<string>(
    trendConfig.manualKeywords.map((k) => k.keyword.trim()).filter(Boolean)
  );

  // 1. Discover trending queries from Google Trends RSS (only on first batch or when APIs are configured)
  const feedOffset = Math.max(0, options?.feedOffset ?? 0);
  const feedLimit = Math.max(1, options?.feedLimit ?? 3);

  if (feedOffset === 0) {
    const rssResults = await Promise.allSettled(
      countries.slice(0, 2).map((c) => fetchGoogleTrendsRss(c, 6))
    );
    rssResults.forEach((res, idx) => {
      if (res.status !== "fulfilled") return;
      for (const item of res.value) keywordSet.add(item.keyword);
      if (res.value.length > 0) {
        notes.push(`Google Trends RSS (${countries[idx]}): ${res.value.length} trending keywords`);
      }
    });
  }

  const keywords = Array.from(keywordSet).slice(0, options?.maxKeywords ?? 6);
  const incomingOffers: IncomingStoreOffer[] = [];

  // 2. Query configured live marketplace APIs (eBay, Amazon PA-API, Flipkart) on batch 0
  if (feedOffset === 0) {
    for (const adapter of affiliateAdapters) {
      if (adapter.merchantName === "AliExpress" && !process.env.ALIEXPRESS_APP_KEY) continue;
      if (adapter.merchantName === "noon" && !process.env.FEED_URL_NOON) continue;
      if (!adapter.isConfigured()) continue;
      for (const country of countries.slice(0, 1)) {
        for (const kw of keywords.slice(0, 2)) {
          try {
            const raw = await adapter.fetchOffers(kw, country);
            for (const offer of raw) {
              incomingOffers.push({
                ...offer,
                merchant: adapter.merchantName,
                trackedUrl: adapter.buildDeepLink(offer.productUrl, "auto-sync"),
              });
            }
          } catch (err) {
            notes.push(
              `${adapter.merchantName} (${kw}): ${err instanceof Error ? err.message : "fetch error"}`
            );
          }
        }
      }
    }
  }

  // 3. Import a fast batch of Affiliate Network Feeds in parallel
  const allFeedSources = getConfiguredFeedSources();
  const totalFeeds = allFeedSources.length;
  const feedSlice = allFeedSources.slice(feedOffset, feedOffset + feedLimit);
  const nextOffset = feedOffset + feedLimit < totalFeeds ? feedOffset + feedLimit : null;
  const itemsPerFeed = feedSlice.length > 0 ? Math.max(3, Math.floor(15 / feedSlice.length)) : 5;

  const feedResults = await Promise.allSettled(
    feedSlice.map(async (src) => {
      const raw = await fetchFeedOffers(src, undefined, itemsPerFeed);
      return { src, raw };
    })
  );

  for (const res of feedResults) {
    if (res.status !== "fulfilled") continue;
    const { src, raw } = res.value;
    const adapter = getAdapter(src.merchant);
    for (const offer of raw) {
      const isAlreadyTracked =
        /\/g\/|admitad|rzekl|dhwnh|ficca2021|tjzuh|impact|sjv\.io|dpbolvw|anrdoezrs/i.test(
          offer.productUrl
        );
      incomingOffers.push({
        ...offer,
        merchant: src.merchant,
        trackedUrl:
          isAlreadyTracked || !adapter
            ? offer.productUrl
            : adapter.buildDeepLink(offer.productUrl, "feed-sync"),
      });
    }
    notes.push(`Feed (${src.merchant}): imported ${raw.length} offers`);
  }

  // 4. Group offers by GTIN / Model / Normalized Brand+Title (max 15 products per fast batch)
  const matchedGroups = groupOffersIntoProducts(incomingOffers, countries[0]).slice(0, 15);

  const prisma = getPrisma();
  let productsUpserted = 0;
  let mode: "postgres" | "local-fallback" = "local-fallback";

  if (prisma && matchedGroups.length > 0) {
    try {
      mode = "postgres";

      const targetSlugs = matchedGroups.map((g) => g.slug);
      const [
        existingBrands,
        existingCategories,
        existingMerchants,
        existingPrograms,
        existingProducts,
        existingAiSlugs,
      ] = await Promise.all([
        prisma.brand.findMany(),
        prisma.category.findMany(),
        prisma.merchant.findMany(),
        prisma.affiliateProgram.findMany(),
        prisma.product.findMany({
          where: { slug: { in: targetSlugs } },
          include: { images: true, offers: true },
        }),
        prisma.aiContent.findMany({
          where: { productSlug: { in: targetSlugs } },
          select: { productSlug: true },
          distinct: ["productSlug"],
        }),
      ]);

      const brandBySlug = new Map(existingBrands.map((b) => [b.slug, b]));
      const brandByName = new Map(existingBrands.map((b) => [b.name.toLowerCase(), b]));
      const catBySlug = new Map(existingCategories.map((c) => [c.slug, c]));
      const merchantByName = new Map(existingMerchants.map((m) => [m.name, m]));
      const programByMerchantId = new Map(existingPrograms.map((p) => [p.merchantId, p]));
      const productBySlug = new Map(existingProducts.map((p) => [p.slug, p]));
      const aiPresentSet = new Set(existingAiSlugs.map((a) => a.productSlug));

      // Ensure all needed brands, categories, and merchants exist before concurrent product upserts
      for (const grp of matchedGroups) {
        const safeBrandName = grp.brand.trim() || "Featured";
        const safeBrandSlug = slugifyBrand(safeBrandName) || "featured";
        if (!brandBySlug.has(safeBrandSlug) && !brandByName.has(safeBrandName.toLowerCase())) {
          const brand = await prisma.brand.upsert({
            where: { slug: safeBrandSlug },
            update: {},
            create: { name: safeBrandName, slug: safeBrandSlug },
          });
          brandBySlug.set(safeBrandSlug, brand);
          brandByName.set(safeBrandName.toLowerCase(), brand);
        }

        if (!catBySlug.has(grp.categorySlug)) {
          const category = await prisma.category.upsert({
            where: { slug: grp.categorySlug },
            update: {},
            create: { name: grp.category, slug: grp.categorySlug },
          });
          catBySlug.set(grp.categorySlug, category);
        }

        for (const off of grp.offers) {
          if (!merchantByName.has(off.merchant)) {
            const merchant = await prisma.merchant.upsert({
              where: { name: off.merchant },
              update: {},
              create: { name: off.merchant },
            });
            merchantByName.set(off.merchant, merchant);
          }
          const m = merchantByName.get(off.merchant)!;
          if (!programByMerchantId.has(m.id)) {
            const prog = await prisma.affiliateProgram.create({
              data: {
                merchantId: m.id,
                name: `${off.merchant} Affiliate`,
                trackingIdEnv: `FEED_URL_${off.merchant.toUpperCase().replace(/\s+/g, "_")}`,
                isActive: true,
              },
            });
            programByMerchantId.set(m.id, prog);
          }
        }
      }

      // Process products concurrently in batches of 5 to keep latency under 3 seconds
      for (let i = 0; i < matchedGroups.length; i += 5) {
        const chunk = matchedGroups.slice(i, i + 5);
        const results = await Promise.allSettled(
          chunk.map(async (grp) => {
            const safeBrandName = grp.brand.trim() || "Featured";
            const safeBrandSlug = slugifyBrand(safeBrandName) || "featured";
            const brand =
              brandBySlug.get(safeBrandSlug) ?? brandByName.get(safeBrandName.toLowerCase())!;
            const category = catBySlug.get(grp.categorySlug)!;
            const existingProd = productBySlug.get(grp.slug);

            const dbProduct = existingProd
              ? await prisma.product.update({
                  where: { id: existingProd.id },
                  data: {
                    title: grp.title,
                    brandId: brand.id,
                    categoryId: category.id,
                    modelNumber: grp.modelNumber,
                    trendScore: 92,
                    status: "PUBLISHED",
                  },
                })
              : await prisma.product.create({
                  data: {
                    title: grp.title,
                    slug: grp.slug,
                    brandId: brand.id,
                    categoryId: category.id,
                    modelNumber: grp.modelNumber,
                    trendScore: 92,
                    status: "PUBLISHED",
                  },
                });

            if (grp.imageUrl && (!existingProd || existingProd.images.length === 0)) {
              await prisma.productImage.create({
                data: {
                  productId: dbProduct.id,
                  url: grp.imageUrl,
                  altText: grp.title,
                  sourceAttribution: "Official affiliate API/feed",
                  isPrimary: true,
                },
              });
            }

            for (const off of grp.offers) {
              const merchant = merchantByName.get(off.merchant)!;
              const offerCountry = off.country ?? countries[0];
              const existingOffer = existingProd?.offers.find(
                (o) => o.merchantId === merchant.id && o.country === offerCountry
              );

              const savedOffer = existingOffer
                ? await prisma.offer.update({
                    where: { id: existingOffer.id },
                    data: {
                      price: off.price,
                      currency: off.currency,
                      discountPct: off.discountPct,
                      shippingInfo: off.shipping,
                      deliveryEstimate: off.deliveryEstimate,
                      inStock: off.inStock,
                    },
                  })
                : await prisma.offer.create({
                    data: {
                      productId: dbProduct.id,
                      merchantId: merchant.id,
                      price: off.price,
                      currency: off.currency,
                      discountPct: off.discountPct,
                      shippingInfo: off.shipping,
                      deliveryEstimate: off.deliveryEstimate,
                      inStock: off.inStock,
                      country: offerCountry,
                    },
                  });

              if (!existingOffer || Number(existingOffer.price) !== off.price) {
                await prisma.priceHistory.create({
                  data: {
                    productId: dbProduct.id,
                    offerId: savedOffer.id,
                    price: off.price,
                  },
                });
              }

              const prog = programByMerchantId.get(merchant.id)!;
              await prisma.affiliateLink.upsert({
                where: { offerId: savedOffer.id },
                update: { deepLink: off.trackedUrl, lastCheckedAt: new Date() },
                create: {
                  affiliateProgramId: prog.id,
                  offerId: savedOffer.id,
                  deepLink: off.trackedUrl,
                  utmSource: "dealscoutai",
                  utmMedium: "affiliate",
                  utmCampaign: "auto-sync",
                  lastCheckedAt: new Date(),
                },
              });
            }

            if (!aiPresentSet.has(grp.slug)) {
              const generated = await generateAllContentForProduct({
                title: grp.title,
                brand: safeBrandName,
                modelNumber: grp.modelNumber,
                category: grp.category,
                specs: [{ group: "General", attribute: "Brand", value: safeBrandName }],
              });
              await prisma.aiContent.createMany({
                data: generated.map((g) => ({
                  productId: dbProduct.id,
                  productSlug: grp.slug,
                  type: g.type as AiContentType,
                  content: g.content,
                  isApproved: !g.flaggedForReview,
                  flaggedForReview: g.flaggedForReview,
                  flagReasons: g.flagReasons,
                })),
                skipDuplicates: true,
              });
            }
          })
        );
        productsUpserted += results.filter((r) => r.status === "fulfilled").length;
      }
    } catch (err) {
      notes.push(`Postgres sync fallback: ${err instanceof Error ? err.message : "DB error"}`);
      mode = "local-fallback";
    }
  }

  // Fallback local/custom catalog storage if Postgres isn't active
  if (mode === "local-fallback" && matchedGroups.length > 0) {
    const store = await readCatalogOverrides();
    for (const grp of matchedGroups) {
      const asProduct: Product = {
        id: `sync-${grp.slug}`,
        slug: grp.slug,
        title: grp.title,
        brand: grp.brand,
        modelNumber: grp.modelNumber,
        category: grp.category,
        categorySlug: grp.categorySlug,
        images: [grp.imageUrl || grp.title],
        specs: [{ group: "General", attribute: "Brand", value: grp.brand }],
        trendScore: 92,
        status: "PUBLISHED",
        offers: grp.offers.map((o, idx) => ({
          id: `so-${grp.slug}-${idx}`,
          merchant: o.merchant,
          merchantLogo: o.merchant.toLowerCase().replace(/\s+/g, "-"),
          price: o.price,
          currency: o.currency,
          country: o.country ?? countries[0],
          discountPct: o.discountPct,
          shipping: o.shipping ?? "Standard",
          deliveryEstimate: o.deliveryEstimate,
          inStock: o.inStock,
          rating: o.rating,
          reviewCount: o.reviewCount,
          affiliateUrl: o.trackedUrl,
          lastUpdated: new Date().toISOString(),
          priceHistory: [{ date: new Date().toISOString().slice(0, 10), price: o.price }],
        })),
      };

      const idx = store.customProducts.findIndex((p) => p.slug === grp.slug);
      if (idx >= 0) store.customProducts[idx] = asProduct;
      else store.customProducts.push(asProduct);

      const generated = await generateAllContentForProduct({
        title: grp.title,
        brand: grp.brand,
        modelNumber: grp.modelNumber,
        category: grp.category,
        specs: asProduct.specs,
      });
      await saveProductContentOverride(grp.slug, generated);
      productsUpserted += 1;
    }
    await writeCatalogOverrides(store);
  }

  // 5. Evaluate active PriceAlerts
  let alertsTriggered = 0;
  const activeAlerts = (await readPriceAlerts()).filter((a) => a.isActive);
  if (activeAlerts.length > 0 && matchedGroups.length > 0) {
    for (const alert of activeAlerts) {
      const grp = matchedGroups.find((g) => g.slug === alert.productSlug);
      if (!grp) continue;
      const matchingOffer = grp.offers
        .filter((o) => (o.country ?? DEFAULT_COUNTRY) === alert.country && o.price <= alert.targetPrice)
        .sort((a, b) => a.price - b.price)[0];

      if (matchingOffer) {
        const res = await sendAlertConfirmationEmail(
          alert.email,
          `Price drop alert: ${grp.title}`,
          `<p><strong>${grp.title}</strong> dropped to <strong>${formatPrice(
            matchingOffer.price,
            alert.country
          )}</strong> on ${matchingOffer.merchant}. <a href="${matchingOffer.trackedUrl}">View deal</a></p>`
        );
        if (res.sent || res.mode === "mock") {
          await deactivatePriceAlert(alert.id);
          alertsTriggered += 1;
        }
      }
    }
  }

  await appendFeedLog({
    jobType: "price-refresh",
    merchant: "Auto-Sync Engine",
    status: incomingOffers.length > 0 ? "success" : "mock",
    message:
      incomingOffers.length > 0
        ? `Batch ${feedOffset + 1}-${Math.min(feedOffset + feedLimit, totalFeeds)}/${totalFeeds}: synced ${productsUpserted} products (${incomingOffers.length} offers)`
        : `Discovered ${keywords.length} Google Trends keywords; add API keys or FEED_URL_* to import live offers`,
  });

  return {
    ranAt: new Date().toISOString(),
    countriesChecked: countries,
    trendsDiscovered: keywords,
    offersFetched: incomingOffers.length,
    productsUpserted,
    alertsTriggered,
    totalFeeds,
    feedOffset,
    nextOffset,
    mode,
    notes,
  };
}
