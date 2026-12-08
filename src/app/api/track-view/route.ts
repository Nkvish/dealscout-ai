import { NextRequest, NextResponse } from "next/server";
import { appendProductView } from "@/lib/tracking/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.productSlug || typeof body.productSlug !== "string") {
    return NextResponse.json({ error: "productSlug is required" }, { status: 400 });
  }

  await appendProductView({
    productSlug: body.productSlug,
    country: typeof body.country === "string" ? body.country : "IN",
    viewedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
