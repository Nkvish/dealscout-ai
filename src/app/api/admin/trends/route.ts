import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/adminGuard";
import { readTrendConfig, writeTrendConfig, TrendConfig, TrendSourceId, TrendPeriod } from "@/lib/trends/sources";
import { appendAuditLog } from "@/lib/admin/catalogStore";
import { appendFeedLog } from "@/lib/tracking/store";
import { CountryCode, isCountryCode, DEFAULT_COUNTRY } from "@/lib/countries";

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const current = await readTrendConfig();

  if (body?.action === "add-keyword") {
    const keyword = typeof body.keyword === "string" ? body.keyword.trim() : "";
    if (!keyword) {
      return NextResponse.json({ error: "Keyword is required" }, { status: 400 });
    }
    const next: TrendConfig = {
      ...current,
      manualKeywords: [
        {
          id: `kw-${Date.now()}`,
          keyword,
          categorySlug: typeof body.categorySlug === "string" ? body.categorySlug : "electronics",
          country: isCountryCode(body.country) ? body.country : DEFAULT_COUNTRY,
          boostScore: Number(body.boostScore) || 10,
          createdAt: new Date().toISOString(),
        },
        ...current.manualKeywords,
      ],
    };
    await writeTrendConfig(next);
    await appendAuditLog({
      actor: session.email,
      action: "ADD_TREND_KEYWORD",
      entity: "TrendKeyword",
      detail: keyword,
    });
    return NextResponse.json({ ok: true, config: next });
  }

  if (body?.action === "remove-keyword") {
    const id = typeof body.id === "string" ? body.id : "";
    const next: TrendConfig = {
      ...current,
      manualKeywords: current.manualKeywords.filter((k) => k.id !== id),
    };
    await writeTrendConfig(next);
    return NextResponse.json({ ok: true, config: next });
  }

  if (body?.action === "save-config") {
    const next: TrendConfig = {
      ...current,
      defaultCountry: isCountryCode(body.defaultCountry) ? (body.defaultCountry as CountryCode) : current.defaultCountry,
      defaultCategory: typeof body.defaultCategory === "string" ? body.defaultCategory : current.defaultCategory,
      defaultPeriod:
        body.defaultPeriod === "24h" || body.defaultPeriod === "7d" || body.defaultPeriod === "30d"
          ? (body.defaultPeriod as TrendPeriod)
          : current.defaultPeriod,
      enabledSources: Array.isArray(body.enabledSources)
        ? (body.enabledSources as TrendSourceId[])
        : current.enabledSources,
    };
    await writeTrendConfig(next);
    await appendFeedLog({
      jobType: "trend-refresh",
      merchant: "Trend Engine",
      status: "success",
      message: `Updated trend config (${next.enabledSources.length} sources, ${next.defaultPeriod})`,
    });
    await appendAuditLog({
      actor: session.email,
      action: "UPDATE_TREND_CONFIG",
      entity: "TrendConfig",
    });
    return NextResponse.json({ ok: true, config: next });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
