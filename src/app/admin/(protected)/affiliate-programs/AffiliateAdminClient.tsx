"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LinkCheckRecord, FeedLogRecord } from "@/lib/tracking/store";

type AutoSyncResult = {
  trendsDiscovered: string[];
  offersFetched: number;
  productsUpserted: number;
  alertsTriggered: number;
  totalFeeds: number;
  feedOffset: number;
  nextOffset: number | null;
  mode: string;
  notes: string[];
};

export default function AffiliateAdminClient({
  merchants,
  initialRates,
  initialChecks,
  initialLogs,
  feedCount = 0,
}: {
  merchants: string[];
  initialRates: Record<string, number>;
  initialChecks: LinkCheckRecord[];
  initialLogs: FeedLogRecord[];
  feedCount?: number;
}) {
  const router = useRouter();
  const [rates, setRates] = useState<Record<string, number>>(initialRates);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<AutoSyncResult | null>(null);

  async function saveRates() {
    setBusy("rates");
    setNotice(null);
    const res = await fetch("/api/admin/affiliate-programs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save-rates", rates }),
    });
    setBusy(null);
    if (res.ok) {
      setNotice("Commission rates saved.");
      router.refresh();
    }
  }

  async function runAction(action: "check-links" | "refresh-prices") {
    setBusy(action);
    setNotice(null);
    const res = await fetch("/api/admin/affiliate-programs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setBusy(null);
    if (res.ok) {
      setNotice(
        action === "check-links"
          ? "Broken-link check completed across all adapters."
          : "Price/feed refresh run logged."
      );
      router.refresh();
    }
  }

  async function runAutoSyncNow() {
    setBusy("auto-sync");
    setNotice("Starting sync batch 1…");
    setSyncResult(null);

    let offset: number | null = 0;
    let totalProducts = 0;
    let totalOffers = 0;
    let batchNum = 1;
    let lastSummary: AutoSyncResult | null = null;
    const allNotes: string[] = [];

    try {
      while (offset !== null) {
        setNotice(`Syncing batch ${batchNum} (${totalProducts} products saved so far)…`);
        const res = await fetch("/api/cron/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ countries: ["SA", "IN", "US"], feedOffset: offset, feedLimit: 3 }),
        });
        const text = await res.text();
        let data: { summary?: AutoSyncResult; error?: string } = {};
        try {
          data = JSON.parse(text);
        } catch {
          data = { error: `HTTP ${res.status}: ${text.slice(0, 120)}` };
        }

        if (!res.ok || !data.summary) {
          setNotice(data.error || `Auto-Sync failed on batch ${batchNum} (HTTP ${res.status}).`);
          break;
        }

        lastSummary = data.summary;
        totalProducts += data.summary.productsUpserted;
        totalOffers += data.summary.offersFetched;
        allNotes.push(...data.summary.notes);
        offset = data.summary.nextOffset;
        batchNum += 1;
      }

      if (lastSummary) {
        setSyncResult({
          ...lastSummary,
          productsUpserted: totalProducts,
          offersFetched: totalOffers,
          notes: allNotes,
        });
        setNotice(
          `Auto-Sync complete (${lastSummary.mode}): ${totalProducts} products synced from ${totalOffers} offers across ${lastSummary.totalFeeds} feeds.`
        );
        router.refresh();
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Network error during Auto-Sync.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6 mt-8">
      {/* Commission Rates */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display text-lg">Estimated commission rates</h3>
            <p className="text-xs text-[var(--color-slate-soft)]">
              Used for estimated revenue on the analytics dashboard until confirmed by network APIs.
            </p>
          </div>
          <button
            type="button"
            onClick={saveRates}
            disabled={busy === "rates"}
            className="text-xs bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-4 py-2 rounded-md font-medium disabled:opacity-50"
          >
            {busy === "rates" ? "Saving…" : "Save rates"}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
          {merchants.map((m) => (
            <label key={m} className="flex items-center justify-between gap-2 rounded border border-[var(--color-border)] px-3 py-2">
              <span className="font-medium truncate">{m}</span>
              <span className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  value={Number(((rates[m] ?? 0.03) * 100).toFixed(2))}
                  onChange={(e) =>
                    setRates((prev) => ({
                      ...prev,
                      [m]: Math.max(0, Math.min(0.5, Number(e.target.value) / 100)),
                    }))
                  }
                  className="w-14 rounded border border-[var(--color-border)] px-1.5 py-0.5 text-right font-mono"
                />
                <span>%</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Broken Link Monitor & Feed Logs */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-lg">Broken affiliate-link monitor &amp; feed jobs</h3>
            <p className="text-xs text-[var(--color-slate-soft)]">
              Validate tracked deep links and record price/feed refresh job runs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={runAutoSyncNow}
              disabled={busy !== null}
              className="text-xs bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-3.5 py-2 rounded-md font-medium disabled:opacity-50"
            >
              {busy === "auto-sync" ? "Syncing…" : "Run Auto-Sync Now"}
            </button>
            <button
              type="button"
              onClick={() => runAction("check-links")}
              disabled={busy !== null}
              className="text-xs bg-[var(--color-ink)] text-white px-3.5 py-2 rounded-md disabled:opacity-50"
            >
              {busy === "check-links" ? "Checking…" : "Run link check"}
            </button>
            <button
              type="button"
              onClick={() => runAction("refresh-prices")}
              disabled={busy !== null}
              className="text-xs border border-[var(--color-border)] px-3.5 py-2 rounded-md hover:border-[var(--color-ink)] disabled:opacity-50"
            >
              {busy === "refresh-prices" ? "Running…" : "Log price refresh"}
            </button>
          </div>
        </div>

        <p className="text-xs text-[var(--color-slate-soft)] mb-3">
          Automated cron runs daily at 06:00 UTC (<code className="bg-[var(--color-paper-dim)] px-1 rounded">/api/cron/sync</code>) ·{" "}
          {feedCount} network feed URL(s) configured via <code className="bg-[var(--color-paper-dim)] px-1 rounded">FEED_URL_*</code> / <code className="bg-[var(--color-paper-dim)] px-1 rounded">AFFILIATE_FEEDS_JSON</code>.
        </p>

        {notice && <p className="text-xs text-[var(--color-signal)] mb-4">{notice}</p>}

        {syncResult && (
          <div className="rounded border border-[var(--color-border)] bg-[var(--color-paper-dim)] p-3 mb-4 text-xs space-y-1">
            <p>
              <strong>Trends discovered ({syncResult.trendsDiscovered.length}):</strong>{" "}
              {syncResult.trendsDiscovered.join(", ") || "None"}
            </p>
            {syncResult.notes.map((n, i) => (
              <p key={i} className="text-[var(--color-slate)]">• {n}</p>
            ))}
          </div>
        )}

        {initialChecks.length > 0 && (
          <div className="overflow-x-auto mb-5">
            <table className="w-full text-xs">
              <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
                <tr>
                  <th className="px-3 py-2 font-medium">Merchant</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Note</th>
                  <th className="px-3 py-2 font-medium">Checked at</th>
                </tr>
              </thead>
              <tbody>
                {initialChecks.map((c) => (
                  <tr key={c.merchant} className="border-t border-[var(--color-border)]">
                    <td className="px-3 py-2 font-medium">{c.merchant}</td>
                    <td className="px-3 py-2">
                      {c.ok ? (
                        <span className="text-[var(--color-signal)]">● Valid</span>
                      ) : (
                        <span className="text-rose-600">● Broken</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[var(--color-slate)]">{c.note}</td>
                    <td className="px-3 py-2 font-mono text-[var(--color-slate-soft)]">
                      {new Date(c.checkedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-slate-soft)] mb-2">
            Recent feed &amp; price-update logs
          </h4>
          {initialLogs.length === 0 ? (
            <p className="text-xs text-[var(--color-slate-soft)]">
              No job runs logged yet — click &quot;Log price refresh&quot; or run the BullMQ workers.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)] text-xs">
              {initialLogs.slice(0, 10).map((log) => (
                <li key={log.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <span className="font-mono text-[var(--color-teal)] mr-2">{log.jobType}</span>
                    <strong>{log.merchant}</strong> — {log.message}
                  </span>
                  <span className="font-mono text-[var(--color-slate-soft)]">
                    {new Date(log.ranAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
