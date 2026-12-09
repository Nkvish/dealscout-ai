import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/adminGuard";
import {
  appendAuditLog,
  getManagedProducts,
  readCatalogOverrides,
  writeCatalogOverrides,
} from "@/lib/admin/catalogStore";
import { ALL_CATEGORIES } from "@/lib/categories";
import { COUNTRIES, CountryCode, DEFAULT_COUNTRY, isCountryCode } from "@/lib/countries";
import { Product, ProductStatus } from "@/lib/types";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ products: await getManagedProducts(true) });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const brand = typeof body?.brand === "string" ? body.brand.trim() : "";
  const categorySlug = typeof body?.categorySlug === "string" ? body.categorySlug : "electronics";
  const price = Number(body?.price);
  const merchant = typeof body?.merchant === "string" && body.merchant.trim() ? body.merchant.trim() : "Amazon";
  const country: CountryCode = isCountryCode(body?.country) ? body.country : DEFAULT_COUNTRY;
  const affiliateUrlInput = typeof body?.affiliateUrl === "string" ? body.affiliateUrl.trim() : "";
  const imageUrlInput = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
  const isSponsored = Boolean(body?.isSponsored);

  if (!title || !brand || !Number.isFinite(price) || price <= 0) {
    return NextResponse.json({ error: "Title, brand, and positive price are required" }, { status: 400 });
  }

  const cat = ALL_CATEGORIES.find((c) => c.slug === categorySlug) ?? ALL_CATEGORIES[0];
  const slug = `${title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const partnerTag = process.env.AMAZON_PARTNER_TAG?.trim() || "dealscoutai-21";
  const defaultAmazonHost = country === "US" ? "amazon.com" : country === "AE" ? "amazon.ae" : country === "SA" ? "amazon.sa" : country === "GB" ? "amazon.co.uk" : country === "DE" ? "amazon.de" : "amazon.in";
  const resolvedUrl = affiliateUrlInput || `https://www.${defaultAmazonHost}/s?k=${encodeURIComponent(title)}&tag=${encodeURIComponent(partnerTag)}`;

  const newProduct: Product = {
    id: `custom-${Date.now()}`,
    slug,
    title,
    brand,
    modelNumber: typeof body?.modelNumber === "string" ? body.modelNumber.trim() || undefined : undefined,
    category: cat.name,
    categorySlug: cat.slug,
    images: [imageUrlInput || title],
    specs: [
      { group: "General", attribute: "Brand", value: brand },
      { group: "General", attribute: "Category", value: cat.name },
    ],
    trendScore: Number(body?.trendScore) || 75,
    isSponsored,
    status: "PUBLISHED",
    offers: [
      {
        id: `co-${Date.now()}`,
        merchant,
        merchantLogo: merchant.toLowerCase().replace(/\s+/g, "-"),
        price,
        currency: COUNTRIES[country].currency,
        country,
        discountPct: 10,
        shipping: "Free",
        deliveryEstimate: "2-3 days",
        inStock: true,
        affiliateUrl: resolvedUrl,
        lastUpdated: new Date().toISOString(),
        priceHistory: [
          { date: new Date(Date.now() - 20 * 86400000).toISOString().slice(0, 10), price: Math.round(price * 1.1) },
          { date: new Date().toISOString().slice(0, 10), price },
        ],
      },
    ],
  };

  const store = await readCatalogOverrides();
  store.customProducts.push(newProduct);
  await writeCatalogOverrides(store);

  await appendAuditLog({
    actor: session.email,
    action: "CREATE_PRODUCT",
    entity: "Product",
    entityId: slug,
    detail: title,
  });

  return NextResponse.json({ ok: true, product: newProduct });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  const store = await readCatalogOverrides();
  const prev = store.overrides[slug] ?? {};

  store.overrides[slug] = {
    ...prev,
    ...(body.status ? { status: body.status as ProductStatus } : {}),
    ...(typeof body.isSponsored === "boolean" ? { isSponsored: body.isSponsored } : {}),
    ...(typeof body.removed === "boolean" ? { removed: body.removed } : {}),
    ...(typeof body.trendScore === "number" ? { trendScore: body.trendScore } : {}),
    ...(typeof body.customAffiliateUrl === "string"
      ? { customAffiliateUrl: body.customAffiliateUrl.trim() || undefined }
      : {}),
    ...(typeof body.customAffiliateMerchant === "string"
      ? { customAffiliateMerchant: body.customAffiliateMerchant.trim() || "Amazon" }
      : {}),
    ...(typeof body.customImageUrl === "string"
      ? { customImageUrl: body.customImageUrl.trim() || undefined }
      : {}),
    ...(typeof body.customPrice === "number" && Number.isFinite(body.customPrice) && body.customPrice > 0
      ? { customPrice: body.customPrice }
      : {}),
  };

  await writeCatalogOverrides(store);

  await appendAuditLog({
    actor: session.email,
    action: "UPDATE_PRODUCT",
    entity: "Product",
    entityId: slug,
    detail: JSON.stringify(body),
  });

  return NextResponse.json({ ok: true, override: store.overrides[slug] });
}
