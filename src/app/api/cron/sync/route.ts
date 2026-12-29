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
    countryParam && isCountryCode(countryParam) ? [countryParam] : ["SA", "IN", "US"];

  const feedOffset = Number(req.nextUrl.searchParams.get("feedOffset") ?? "0") || 0;
  const feedLimit = Number(req.nextUrl.searchParams.get("feedLimit") ?? "3") || 3;

  const summary = await runAutoSync({ countries, feedOffset, feedLimit });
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
  const feedOffset = typeof body?.feedOffset === "number" ? body.feedOffset : 0;
  const feedLimit = typeof body?.feedLimit === "number" ? body.feedLimit : 3;

  const summary = await runAutoSync({ countries, feedOffset, feedLimit });
  return NextResponse.json({ ok: true, summary });
}
