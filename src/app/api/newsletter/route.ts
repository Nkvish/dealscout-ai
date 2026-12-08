import { NextRequest, NextResponse } from "next/server";
import { subscribeNewsletter, sendAlertConfirmationEmail } from "@/lib/userEngagement";
import { CountryCode, DEFAULT_COUNTRY, isCountryCode } from "@/lib/countries";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const frequency = body?.frequency === "daily" ? "daily" : "weekly";
  const country: CountryCode = isCountryCode(body?.country) ? body.country : DEFAULT_COUNTRY;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const { record, alreadySubscribed } = await subscribeNewsletter(email, country, frequency);

  if (!alreadySubscribed) {
    await sendAlertConfirmationEmail(
      email,
      "Welcome to DealScout AI Trending Alerts",
      "<p>You are subscribed to DealScout AI trending product &amp; price-drop digests.</p>"
    );
  }

  return NextResponse.json({ ok: true, alreadySubscribed, subscription: record });
}
