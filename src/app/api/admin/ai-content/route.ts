import { NextRequest, NextResponse } from "next/server";
import { getManagedProducts, appendAuditLog } from "@/lib/admin/catalogStore";
import { generateAllContentForProduct, generateContent } from "@/lib/ai/generateProductContent";
import { readSampleContent, saveProductContentOverride } from "@/lib/ai/sampleContentStats";
import { AiContentType, GeneratedContent } from "@/lib/ai/types";
import { requireAdminSession } from "@/lib/auth/adminGuard";

export async function GET(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }
  const allSample = await readSampleContent();
  const existing = allSample[slug] ?? [];
  return NextResponse.json({ slug, content: existing });
}

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  const allManaged = await getManagedProducts(true);
  const product = allManaged.find((p) => p.slug === body.slug);
  if (!product) {
    return NextResponse.json({ error: `No product found for slug "${body.slug}"` }, { status: 404 });
  }

  const verifiedAttrs = {
    title: product.title,
    brand: product.brand,
    modelNumber: product.modelNumber,
    category: product.category,
    specs: product.specs,
  };

  const type = body.type as AiContentType | undefined;
  const result = type
    ? [await generateContent(type, verifiedAttrs)]
    : await generateAllContentForProduct(verifiedAttrs);

  await appendAuditLog({
    actor: session.email,
    action: "GENERATE_AI_CONTENT",
    entity: "Product",
    entityId: product.slug,
  });

  return NextResponse.json({ slug: body.slug, content: result });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.slug || !Array.isArray(body?.items)) {
    return NextResponse.json({ error: "slug and items array are required" }, { status: 400 });
  }

  const items = body.items as GeneratedContent[];
  await saveProductContentOverride(body.slug, items, session.email);

  await appendAuditLog({
    actor: session.email,
    action: "SAVE_AI_CONTENT",
    entity: "AiContent",
    entityId: body.slug,
    detail: `${items.filter((i) => i.isApproved).length}/${items.length} approved`,
  });

  return NextResponse.json({ ok: true, slug: body.slug, content: items });
}
