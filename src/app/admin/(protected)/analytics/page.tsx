export const dynamic = "force-dynamic";

import { revenueByStore, topProducts, topCategories, topSearchKeywords, totalClicks } from "@/lib/tracking/stats";
import { getProductBySlug } from "@/lib/mock-data";

export default function AnalyticsPage() {
  const stores = revenueByStore();
  const products = topProducts();
  const categories = topCategories();
  const keywords = topSearchKeywords();
  const clicks = totalClicks();
  const totalEstRevenue = stores.reduce((sum, s) => sum + s.estRevenue, 0);

  return (
    <div>
      <h2 className="font-display text-xl mb-1">Analytics</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        Live numbers from real click events recorded via{" "}
        <code className="bg-[var(--color-paper-dim)] px-1 rounded">/api/track-click</code>. Revenue is an
        estimate using the commission rates in{" "}
        <code className="bg-[var(--color-paper-dim)] px-1 rounded">src/lib/tracking/commissionRates.ts</code> —
        it will be replaced by each network&apos;s reported conversions once
        available.
      </p>

      {clicks === 0 ? (
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-slate)]">
          No clicks recorded yet. Open a{" "}
          <a href="/trending" className="text-[var(--color-teal)] hover:underline">product page</a> and click
          &quot;View deal&quot; to generate data here.
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Total clicks</p>
              <p className="font-display text-3xl mt-1">{clicks}</p>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Est. revenue</p>
              <p className="font-display text-3xl mt-1 text-[var(--color-signal)]">₹{totalEstRevenue.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Stores with clicks</p>
              <p className="font-display text-3xl mt-1">{stores.length}</p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
                <tr>
                  <th className="px-4 py-2 font-medium">Store</th>
                  <th className="px-4 py-2 font-medium">Clicks</th>
                  <th className="px-4 py-2 font-medium">Est. revenue</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((row) => (
                  <tr key={row.store} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-3">{row.store}</td>
                    <td className="px-4 py-3">{row.clicks}</td>
                    <td className="px-4 py-3 font-mono">₹{row.estRevenue.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <h3 className="text-sm font-medium mb-3">Top products</h3>
          {products.length === 0 ? (
            <p className="text-xs text-[var(--color-slate-soft)]">No data yet</p>
          ) : (
            <ul className="text-sm space-y-2">
              {products.map((p) => {
                const product = getProductBySlug(p.slug);
                return (
                  <li key={p.slug} className="flex justify-between">
                    <a href={`/product/${p.slug}`} className="hover:text-[var(--color-teal)] truncate mr-2">
                      {product?.title ?? p.title}
                    </a>
                    <span className="text-[var(--color-slate-soft)] shrink-0">{p.clicks}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <h3 className="text-sm font-medium mb-3">Top categories</h3>
          {categories.length === 0 ? (
            <p className="text-xs text-[var(--color-slate-soft)]">No data yet</p>
          ) : (
            <ul className="text-sm space-y-2">
              {categories.map((c) => (
                <li key={c.category} className="flex justify-between">
                  <span>{c.category}</span>
                  <span className="text-[var(--color-slate-soft)]">{c.clicks}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <h3 className="text-sm font-medium mb-3">Top search keywords</h3>
          {keywords.length === 0 ? (
            <p className="text-xs text-[var(--color-slate-soft)]">No data yet</p>
          ) : (
            <ul className="text-sm space-y-2">
              {keywords.map((k) => (
                <li key={k.query} className="flex justify-between">
                  <span>{k.query}</span>
                  <span className="text-[var(--color-slate-soft)]">{k.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-[var(--color-border)] bg-white p-4">
        <h3 className="text-sm font-medium mb-2">Not yet built</h3>
        <p className="text-sm text-[var(--color-slate-soft)]">
          Country-wise breakdown and date-range filters need the full
          ClickEvent table (with country + queryable dates) from Phase 8's
          database — this file-based store only tracks aggregate counts for
          now.
        </p>
      </div>
    </div>
  );
}
