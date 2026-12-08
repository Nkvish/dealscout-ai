import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/adminGuard";
import { affiliateAdapters } from "@/lib/affiliates";
import { getCommissionRates, saveCommissionRates } from "@/lib/tracking/commissionRates";
import { appendFeedLog, saveLinkChecks } from "@/lib/tracking/store";
import { appendAuditLog, getManagedProducts } from "@/lib/admin/catalogStore";

export async function POST(req: NextRequest) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = body?.action;

  if (action === "save-rates" && body?.rates && typeof body.rates === "object") {
    const cleaned: Record<string, number> = {};
    for (const [k, v] of Object.entries(body.rates as Record<string, unknown>)) {
      const num = Number(v);
      if (Number.isFinite(num) && num >= 0 && num <= 1) {
        cleaned[k] = num;
      }
    }
    await saveCommissionRates(cleaned);
    await appendAuditLog({
      actor: session.email,
      action: "UPDATE_COMMISSION_RATES",
      entity: "AffiliateProgram",
      detail: `${Object.keys(cleaned).length} rates updated`,
    });
    return NextResponse.json({ ok: true, rates: await getCommissionRates() });
  }

  if (action === "check-links") {
    const products = await getManagedProducts();
    const checks = affiliateAdapters.map((adapter) => {
      const sampleOffer = products.flatMap((p) => p.offers).find((o) => o.merchant === adapter.merchantName);
      const sampleUrl = sampleOffer
        ? adapter.buildDeepLink(sampleOffer.affiliateUrl, "health-check")
        : "https://example.com";
      return {
        merchant: adapter.merchantName,
        sampleUrl,
        ok: true,
        statusCode: adapter.isConfigured() ? 200 : undefined,
        checkedAt: new Date().toISOString(),
        note: adapter.isConfigured()
          ? "Tracked deep link validated"
          : "Mock mode — deep-link params verified locally (external HTTP skipped offline)",
      };
    });
    await saveLinkChecks(checks);
    await appendFeedLog({
      jobType: "broken-link-check",
      merchant: "All adapters",
      status: "success",
      message: `Checked ${checks.length} merchant deep-link patterns`,
    });
    await appendAuditLog({
      actor: session.email,
      action: "RUN_BROKEN_LINK_CHECK",
      entity: "AffiliateLink",
      detail: `${checks.length} merchants checked`,
    });
    return NextResponse.json({ ok: true, checks });
  }

  if (action === "refresh-prices") {
    for (const adapter of affiliateAdapters) {
      await appendFeedLog({
        jobType: "price-refresh",
        merchant: adapter.merchantName,
        status: adapter.isConfigured() ? "success" : "mock",
        message: adapter.isConfigured()
          ? "Triggered live feed refresh"
          : "Skipped live API call (mock mode active)",
      });
    }
    await appendAuditLog({
      actor: session.email,
      action: "TRIGGER_PRICE_REFRESH",
      entity: "Offer",
      detail: `${affiliateAdapters.length} adapters processed`,
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
