import Link from "next/link";
import { Product } from "@/lib/types";
import { lowestOfferFor } from "@/lib/mock-data";
import { CountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";

export default function ComparisonTable({ products, country = DEFAULT_COUNTRY }: { products: Product[]; country?: CountryCode }) {
  const allAttrs = Array.from(
    new Set(products.flatMap((p) => p.specs.map((s) => s.attribute)))
  );
  const title = products.map((p) => p.title).join(" vs ");

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 overflow-x-auto">
      <h1 className="font-display text-2xl md:text-3xl mb-6">{title}</h1>

      <table className="w-full text-sm border-collapse min-w-[600px]">
        <thead>
          <tr>
            <th className="text-left py-2 w-40"></th>
            {products.map((p) => (
              <th key={p.id} className="text-left py-2 px-3 align-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.images[0]} alt={p.title} className="w-24 h-24 object-cover rounded-md mb-2" />
                <Link href={`/product/${p.slug}`} className="font-medium hover:text-[var(--color-teal)]">
                  {p.title}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[var(--color-border)]">
            <td className="py-2 text-[var(--color-slate-soft)]">Best price</td>
            {products.map((p) => {
              const best = lowestOfferFor(p, country);
              return (
                <td key={p.id} className="py-2 px-3 font-mono font-semibold">
                  {formatPrice(best.price, country)}
                  <span className="text-[var(--color-slate-soft)] font-normal"> · {best.merchant}</span>
                </td>
              );
            })}
          </tr>
          {allAttrs.map((attr) => (
            <tr key={attr} className="border-t border-[var(--color-border)]">
              <td className="py-2 text-[var(--color-slate-soft)]">{attr}</td>
              {products.map((p) => {
                const val = p.specs.find((s) => s.attribute === attr)?.value;
                return (
                  <td key={p.id} className="py-2 px-3">
                    {val ?? "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-6 text-xs text-[var(--color-slate-soft)]">
        Prices and availability may change. Please confirm the final price on the seller&apos;s website.
      </p>
    </div>
  );
}
