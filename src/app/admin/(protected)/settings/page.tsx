export const dynamic = "force-dynamic";

import { getManagedProducts, readAuditLogs, readCollections } from "@/lib/admin/catalogStore";
import { COUNTRIES } from "@/lib/countries";
import { ALL_CATEGORIES } from "@/lib/categories";
import { getAllBrands } from "@/lib/mock-data";
import { readNewsletterSubscribers, readPriceAlerts } from "@/lib/userEngagement";
import CollectionsClient from "./CollectionsClient";

export default async function AdminSettingsPage() {
  const [collections, managedProducts, auditLogs, allAlerts, allSubs] = await Promise.all([
    readCollections(),
    getManagedProducts(true),
    readAuditLogs(),
    readPriceAlerts(),
    readNewsletterSubscribers(),
  ]);
  const products = managedProducts.map((p) => ({ slug: p.slug, title: p.title }));
  const brands = getAllBrands();
  const alertsCount = allAlerts.filter((a) => a.isActive).length;
  const newsletterCount = allSubs.length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-xl mb-1">Collections, taxonomy &amp; audit logs</h2>
        <p className="text-sm text-[var(--color-slate-soft)]">
          Manage curated collections, inspect supported countries/currencies, and review admin activity.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate-soft)] uppercase">Categories</p>
          <p className="font-display text-2xl mt-1">{ALL_CATEGORIES.length}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate-soft)] uppercase">Brands</p>
          <p className="font-display text-2xl mt-1">{brands.length}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate-soft)] uppercase">Active price alerts</p>
          <p className="font-display text-2xl mt-1">{alertsCount}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs text-[var(--color-slate-soft)] uppercase">Newsletter subs</p>
          <p className="font-display text-2xl mt-1">{newsletterCount}</p>
        </div>
      </div>

      <CollectionsClient collections={collections} products={products} />

      {/* Countries & Currencies */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <h3 className="font-display text-lg mb-3">Supported countries &amp; currencies</h3>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          {Object.values(COUNTRIES).map((c) => (
            <div key={c.code} className="rounded border border-[var(--color-border)] px-3 py-2 flex justify-between">
              <span className="font-medium">{c.name}</span>
              <span className="font-mono text-[var(--color-slate-soft)]">
                {c.code} · {c.currency} ({c.symbol.trim()})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <h3 className="font-display text-lg mb-3">Admin audit logs</h3>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[var(--color-slate-soft)]">
            No admin actions recorded in this session yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border)] text-xs">
            {auditLogs.slice(0, 20).map((log) => (
              <li key={log.id} className="py-2 flex flex-wrap justify-between gap-2">
                <span>
                  <span className="font-mono text-[var(--color-teal)] mr-2">{log.action}</span>
                  <span>{log.entity}</span>
                  {log.entityId ? ` (${log.entityId})` : ""}
                  {log.detail ? ` — ${log.detail}` : ""}
                  <span className="text-[var(--color-slate-soft)]"> by {log.actor}</span>
                </span>
                <span className="font-mono text-[var(--color-slate-soft)]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
