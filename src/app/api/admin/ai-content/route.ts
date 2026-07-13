import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/mock-data";
import { generateAllContentForProduct, generateContent } from "@/lib/ai/generateProductContent";
import { AiContentType } from "@/lib/ai/types";

// POST /api/admin/ai-content
// Body: { slug: string, type?: AiContentType }
// Omitting `type` generates all content types for the product.
//
// NOTE: this route has no auth check yet — Phase 5 (admin panel) adds
// session/role checks before this ships. Treat as internal-only until then.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  const product = getProductBySlug(body.slug);
  if (!product) {
    return NextResponse.json({ error: `No product found for slug "${body.slug}"` }, { status: 404 });
  }

  // Only verified attributes are passed in — no price/rating/stock fields exist
  // on this object, so the AI layer structurally cannot see or leak them.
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

  return NextResponse.json({ slug: body.slug, content: result });
}
