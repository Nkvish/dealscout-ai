"use client";

import { useState } from "react";
import { Offer, Product } from "@/lib/types";
import { CountryCode, formatPrice } from "@/lib/countries";
import PricePulse from "./PricePulse";
import DealButton from "./DealButton";

type SortMode = "lowest-price" | "highest-rating" | "fastest-delivery" | "best-discount" | "most-popular";

const POPULARITY_ORDER: Record<string, number> = {
  Amazon: 10,
  Flipkart: 9,
  noon: 9,
  Walmart: 8,
  eBay: 7,
  Croma: 6,
  "Reliance Digital": 6,
  Myntra: 6,
  "Sharaf DG": 5,
  Extra: 5,
  Jarir: 5,
  AliExpress: 4,
  Snapdeal: 3,
};

function deliveryDays(est?: string): number {
  if (!est) return 99;
  const match = est.match(/\d+/);
  return match ? Number(match[0]) : 99;
}

export default function OfferComparisonTable({
  product,
  offers,
  country,
}: {
  product: Product;
  offers: Offer[];
  country: CountryCode;
}) {
  const [sortMode, setSortMode] = useState<SortMode>("lowest-price");
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = inStockOnly ? offers.filter((o) => o.inStock) : offers;

  const sorted = [...filtered].sort((a, b) => {
    switch (sortMode) {
      case "highest-rating":
        return (b.rating ?? 0) - (a.rating ?? 0);
      case "fastest-delivery":
        return deliveryDays(a.deliveryEstimate) - deliveryDays(b.deliveryEstimate);
      case "best-discount":
        return (b.discountPct ?? 0) - (a.discountPct ?? 0);
      case "most-popular":
        return (POPULARITY_ORDER[b.merchant] ?? 0) - (POPULARITY_ORDER[a.merchant] ?? 0);
      default:
        return a.price - b.price;
    }
  });

  const sortOptions: { key: SortMode; label: string }[] = [
    { key: "lowest-price", label: "Lowest price" },
    { key: "highest-rating", label: "Highest rating" },
    { key: "fastest-delivery", label: "Fastest delivery" },
    { key: "best-discount", label: "Best discount" },
    { key: "most-popular", label: "Most popular store" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSortMode(opt.key)}
              className={`px-3 py-1.5 rounded-full border transition-colors ${
                sortMode === opt.key
                  ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                  : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-ink)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded border-[var(--color-border)] accent-[var(--color-signal)]"
          />
          <span>In-stock only</span>
        </label>
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-[var(--color-slate)] border border-[var(--color-border)] rounded-lg p-4 bg-white">
          No matching offers for your current filter.
        </p>
      ) : (
        <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Store</th>
                <th className="px-4 py-2.5 font-medium">Price</th>
                <th className="px-4 py-2.5 font-medium">Discount</th>
                <th className="px-4 py-2.5 font-medium">Shipping &amp; Delivery</th>
                <th className="px-4 py-2.5 font-medium">Rating</th>
                <th className="px-4 py-2.5 font-medium">Availability</th>
                <th className="px-4 py-2.5 font-medium">Trend</th>
                <th className="px-4 py-2.5 font-medium">Buy Link</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((o, idx) => (
                <tr key={o.id} className="border-t border-[var(--color-border)]">
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-2">
                      <span>{o.merchant}</span>
                      {idx === 0 && sortMode === "lowest-price" && (
                        <span className="text-[10px] uppercase tracking-wide bg-[var(--color-signal-soft)] text-[var(--color-signal)] px-1.5 py-0.5 rounded font-semibold">
                          Best
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                    {formatPrice(o.price, o.country)}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-signal)] whitespace-nowrap">
                    {o.discountPct ? `${o.discountPct}% off` : "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-[var(--color-slate)]">
                    <div>{o.shipping}</div>
                    {o.deliveryEstimate && (
                      <div className="text-[var(--color-slate-soft)]">Est. {o.deliveryEstimate}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {o.rating ? `${o.rating} ★ (${o.reviewCount?.toLocaleString() ?? 0})` : "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {o.inStock ? (
                      <span className="text-xs font-medium text-[var(--color-signal)]">In stock</span>
                    ) : (
                      <span className="text-xs font-medium text-rose-600">Out of stock</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <PricePulse history={o.priceHistory} width={56} height={20} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <DealButton product={product} offer={o} country={country} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-1 text-xs text-[var(--color-slate-soft)]">
        <p className="bg-[var(--color-amber-soft)] text-[var(--color-ink)] rounded px-3 py-1.5 inline-block w-fit">
          We may earn a commission when you buy through links on this site, at no extra cost to you.
        </p>
        <p>
          Prices and availability may change. Please confirm the final price on the seller&apos;s website.
        </p>
      </div>
    </div>
  );
}
