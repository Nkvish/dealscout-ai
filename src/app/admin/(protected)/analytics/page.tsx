export const dynamic = "force-dynamic";

import Link from "next/link";
import {
  DateRangeKey,
  revenueByCountry,
  revenueByStore,
  topCategories,
  topProducts,
  topSearchKeywords,
  totalClicks,
  totalViews,
} from "@/lib/tracking/stats";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { COUNTRIES } from "@/lib/countries";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; country?: string }>;
}) {
  const sp = await searchParams;
  const range: DateRangeKey =
    sp.range === "7d" || sp.range === "30d" || sp.range === "90d" ? sp.range : "all";
  const countryFilter = sp.country || "ALL";

  const [stores, byCountry, products, categories, keywords, clicks, views, allProducts] =
    await Promise.all([
      revenueByStore(range, countryFilter),
      revenueByCountry(range),
      topProducts(5, range, countryFilter),
      topCategories(5, range, countryFilter),
      topSearchKeywords(5, range),
      totalClicks(range, countryFilter),
      totalViews(range, countryFilter),
      getManagedProducts(true),
    ]);
  const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : "—";
  const totalEstRevenue = stores.reduce((sum, s) => sum + s.estRevenue, 0);

  const ranges: { key: DateRangeKey; label: string }[] = [
    { key: "7d", label: "Last 7 days" },
    { key: "30d", label: "Last 30 days" },
    { key: "90d", label: "Last 90 days" },
    { key: "all", label: "All time" },
  ];

  return (
    <div>
      <h2 className="font-display text-xl mb-1">Affiliate tracking &amp; revenue analytics</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-5">
        Live click attribution via <code className="bg-[var(--color-paper-dim)] px-1 rounded">/api/track-click</code>{" "}
        and view events via <code className="bg-[var(--color-paper-dim)] px-1 rounded">/api/track-view</code>.
      </p>

      {/* Date Range + Country Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-white p-3 mb-6 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[var(--color-slate-soft)] mr-1">Date range:</span>
          {ranges.map((r) => (
            <Link
              key={r.key}
              href={`/admin/analytics?range=${r.key}&country=${countryFilter}`}
              className={`px-3 py-1 rounded-full border ${
                range === r.key
                  ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                  : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[var(--color-slate-soft)] mr-1">Country:</span>
          <Link
            href={`/admin/analytics?range=${range}&country=ALL`}
            className={`px-2.5 py-1 rounded-full border ${
              countryFilter === "ALL"
                ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
                : "border-[var(--color-border)]"
            }`}
          >
            All
          </Link>
          {Object.keys(COUNTRIES).map((code) => (
            <Link
              key={code}
              href={`/admin/analytics?range=${range}&country=${code}`}
              className={`px-2.5 py-1 rounded-full border ${
                countryFilter === code
                  ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
                  : "border-[var(--color-border)]"
              }`}
            >
              {code}
            </Link>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Total clicks</p>
          <p className="font-display text-3xl mt-1">{clicks}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Product views</p>
          <p className="font-display text-3xl mt-1">{views}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Click-through rate</p>
          <p className="font-display text-3xl mt-1">{ctr === "—" ? "—" : `${ctr}%`}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--color-slate-soft)]">Est. commission</p>
          <p className="font-display text-3xl mt-1 text-[var(--color-signal)]">
            {totalEstRevenue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {clicks === 0 ? (
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-slate)] mb-6">
          No clicks recorded for this filter yet. Open a{" "}
          <Link href="/trending" className="text-[var(--color-teal)] hover:underline">
            product page
          </Link>{" "}
          and click &quot;View deal&quot; to generate click-attribution data.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-paper-dim)]">
              <h3 className="text-sm font-medium">Clicks &amp; est. revenue by store</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-[var(--color-slate-soft)]">
                <tr>
                  <th className="px-4 py-2 font-medium">Store</th>
                  <th className="px-4 py-2 font-medium">Clicks</th>
                  <th className="px-4 py-2 font-medium">Est. commission</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((row) => (
                  <tr key={row.store} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-2.5">{row.store}</td>
                    <td className="px-4 py-2.5">{row.clicks}</td>
                    <td className="px-4 py-2.5 font-mono">{row.estRevenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-paper-dim)]">
              <h3 className="text-sm font-medium">Country-wise performance</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-[var(--color-slate-soft)]">
                <tr>
                  <th className="px-4 py-2 font-medium">Country</th>
                  <th className="px-4 py-2 font-medium">Clicks</th>
                  <th className="px-4 py-2 font-medium">Est. commission</th>
                </tr>
              </thead>
              <tbody>
                {byCountry.map((row) => (
                  <tr key={row.country} className="border-t border-[var(--color-border)]">
                    <td className="px-4 py-2.5">
                      {COUNTRIES[row.country as keyof typeof COUNTRIES]?.name ?? row.country}
                    </td>
                    <td className="px-4 py-2.5">{row.clicks}</td>
                    <td className="px-4 py-2.5 font-mono">{row.estRevenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[var(--color-border)] bg-white p-4">
          <h3 className="text-sm font-medium mb-3">Top products</h3>
          {products.length === 0 ? (
            <p className="text-xs text-[var(--color-slate-soft)]">No data yet</p>
          ) : (
            <ul className="text-sm space-y-2">
              {products.map((p) => {
                const product = allProducts.find((x) => x.slug === p.slug);
                return (
                  <li key={p.slug} className="flex justify-between">
                    <Link href={`/product/${p.slug}`} className="hover:text-[var(--color-teal)] truncate mr-2">
                      {product?.title ?? p.title}
                    </Link>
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
        <h3 className="text-sm font-medium mb-1">Conversion reports &amp; commission rates</h3>
        <p className="text-xs text-[var(--color-slate-soft)]">
          Estimated revenue uses your editable rates in{" "}
          <Link href="/admin/affiliate-programs" className="text-[var(--color-teal)] underline">
            Affiliate programs
          </Link>
          . Confirmed network conversions populate once live affiliate reporting credentials are connected.
        </p>
      </div>
    </div>
  );
}
