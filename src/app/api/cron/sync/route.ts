import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/adminGuard";
import { runAutoSync } from "@/lib/sync/runAutoSync";
import { CountryCode, isCountryCode } from "@/lib/countries";

export const maxDuration = 60;

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get("authorization");
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  // Allow Vercel Cron header if CRON_SECRET is not configured yet, or valid admin session
  if (!cronSecret && req.headers.get("x-vercel-cron")) {
    return true;
  }
  const admin = await requireAdminSession();
  return Boolean(admin);
}

export async function GET(req: NextRequest) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const countryParam = req.nextUrl.searchParams.get("country") ?? undefined;
  const countries: CountryCode[] | undefined =
    countryParam && isCountryCode(countryParam) ? [countryParam] : ["IN", "SA", "US"];

  const summary = await runAutoSync({ countries });
  return NextResponse.json({ ok: true, summary });
}

export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const countries = Array.isArray(body?.countries)
    ? (body.countries.filter((c: unknown) => typeof c === "string" && isCountryCode(c)) as CountryCode[])
    : undefined;

  const summary = await runAutoSync({ countries });
  return NextResponse.json({ ok: true, summary });
}
