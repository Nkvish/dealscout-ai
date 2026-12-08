import { NextRequest, NextResponse } from "next/server";
import {
  createPriceAlert,
  deactivatePriceAlert,
  readPriceAlerts,
  sendAlertConfirmationEmail,
} from "@/lib/userEngagement";
import { CountryCode, isCountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";
import { getManagedProducts } from "@/lib/admin/catalogStore";

export async function GET(req: NextRequest) {
  const email = (req.nextUrl.searchParams.get("email") ?? "").trim().toLowerCase();
  const alerts = (await readPriceAlerts()).filter((a) => a.isActive);
  const filtered = email ? alerts.filter((a) => a.email.toLowerCase() === email) : [];
  return NextResponse.json({ alerts: filtered });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const productSlug = typeof body?.productSlug === "string" ? body.productSlug.trim() : "";
  const targetPrice = Number(body?.targetPrice);
  const country: CountryCode = isCountryCode(body?.country) ? body.country : DEFAULT_COUNTRY;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }
  if (!productSlug || !Number.isFinite(targetPrice) || targetPrice <= 0) {
    return NextResponse.json({ error: "Product and positive target price are required" }, { status: 400 });
  }

  const managed = await getManagedProducts();
  const product = managed.find((p) => p.slug === productSlug);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const record = await createPriceAlert({
    email,
    productSlug: product.slug,
    productTitle: product.title,
    targetPrice,
    country,
  });

  const emailResult = await sendAlertConfirmationEmail(
    email,
    `Price alert set: ${product.title}`,
    `<p>We will notify you when <strong>${product.title}</strong> drops to or below <strong>${formatPrice(
      targetPrice,
      country
    )}</strong>.</p>`
  );

  return NextResponse.json({ alert: record, emailMode: emailResult.mode });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const ok = await deactivatePriceAlert(id);
  return NextResponse.json({ ok });
}
