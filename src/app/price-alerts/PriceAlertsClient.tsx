"use client";

import { useState } from "react";
import Link from "next/link";
import { COUNTRIES, CountryCode, formatPrice } from "@/lib/countries";

type AlertRow = {
  id: string;
  email: string;
  productSlug: string;
  productTitle: string;
  targetPrice: number;
  country: CountryCode;
  createdAt: string;
};

type ProductOption = {
  slug: string;
  title: string;
  currentPrice: number;
  country: CountryCode;
};

export default function PriceAlertsClient({
  products,
  defaultCountry,
}: {
  products: ProductOption[];
  defaultCountry: CountryCode;
}) {
  const [email, setEmail] = useState("");
  const [productSlug, setProductSlug] = useState(products[0]?.slug ?? "");
  const [targetPrice, setTargetPrice] = useState(
    String(Math.round((products[0]?.currentPrice ?? 1000) * 0.9))
  );
  const [status, setStatus] = useState<string | null>(null);
  const [lookupEmail, setLookupEmail] = useState("");
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loadingLookup, setLoadingLookup] = useState(false);

  function handleProductChange(slug: string) {
    setProductSlug(slug);
    const p = products.find((x) => x.slug === slug);
    if (p) setTargetPrice(String(Math.round(p.currentPrice * 0.9)));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const res = await fetch("/api/price-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        productSlug,
        targetPrice: Number(targetPrice),
        country: defaultCountry,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || "Failed to create alert.");
      return;
    }
    setStatus("Price alert saved! You can view or manage your alerts below.");
    setLookupEmail(email);
    await fetchAlerts(email);
  }

  async function fetchAlerts(targetEmail: string) {
    if (!targetEmail.trim()) return;
    setLoadingLookup(true);
    try {
      const res = await fetch(`/api/price-alerts?email=${encodeURIComponent(targetEmail.trim())}`);
      const data = await res.json();
      setAlerts(data.alerts ?? []);
    } finally {
      setLoadingLookup(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/price-alerts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <form onSubmit={handleCreate} className="rounded-lg border border-[var(--color-border)] bg-white p-6 space-y-4">
        <h2 className="font-display text-xl">Create a price-drop alert</h2>

        <div>
          <label className="block text-xs text-[var(--color-slate-soft)] mb-1">Product</label>
          <select
            value={productSlug}
            onChange={(e) => handleProductChange(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
          >
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} (now {formatPrice(p.currentPrice, p.country)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-[var(--color-slate-soft)] mb-1">
            Target price ({COUNTRIES[defaultCountry].currency})
          </label>
          <input
            type="number"
            min={1}
            required
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs text-[var(--color-slate-soft)] mb-1">Your email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white py-2.5 text-sm font-medium transition-colors"
        >
          Set price alert
        </button>

        {status && <p className="text-xs text-[var(--color-signal)]">{status}</p>}
      </form>

      <div className="rounded-lg border border-[var(--color-border)] bg-white p-6 space-y-4">
        <h2 className="font-display text-xl">Check or cancel active alerts</h2>
        <div className="flex gap-2">
          <input
            type="email"
            value={lookupEmail}
            onChange={(e) => setLookupEmail(e.target.value)}
            placeholder="Enter your alert email"
            className="flex-1 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => fetchAlerts(lookupEmail)}
            className="rounded-md bg-[var(--color-ink)] text-white px-4 py-2 text-sm"
          >
            {loadingLookup ? "Loading…" : "Find"}
          </button>
        </div>

        {alerts.length === 0 ? (
          <p className="text-xs text-[var(--color-slate-soft)]">
            Enter an email above to inspect active alerts.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {alerts.map((a) => (
              <li key={a.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <Link href={`/product/${a.productSlug}`} className="font-medium hover:text-[var(--color-teal)]">
                    {a.productTitle}
                  </Link>
                  <p className="text-xs text-[var(--color-slate-soft)] font-mono">
                    Alert ≤ {formatPrice(a.targetPrice, a.country)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(a.id)}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
