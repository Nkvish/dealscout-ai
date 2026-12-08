import { NextRequest, NextResponse } from "next/server";
import { appendClickEvent } from "@/lib/tracking/store";

// Fired via navigator.sendBeacon (or fetch keepalive) from DealButton just
// before the affiliate link opens. No PII is collected — no user ID, no IP
// logged, just what's needed for the revenue dashboard and top-products
// reporting.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.productSlug || !body?.merchant || typeof body?.price !== "number") {
    return NextResponse.json({ error: "productSlug, merchant, and price are required" }, { status: 400 });
  }

  await appendClickEvent({
    productSlug: body.productSlug,
    productTitle: body.productTitle ?? body.productSlug,
    category: body.category ?? "Unknown",
    merchant: body.merchant,
    price: body.price,
    country: body.country ?? "IN",
    clickedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
