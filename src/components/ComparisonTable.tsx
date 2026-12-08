import Link from "next/link";
import { Product } from "@/lib/types";
import { lowestOfferFor } from "@/lib/mock-data";
import { CountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";
import { mockGenerate } from "@/lib/ai/mockGenerate";
import ProductImage from "./ProductImage";
import DealButton from "./DealButton";

export default function ComparisonTable({
  products,
  country = DEFAULT_COUNTRY,
}: {
  products: Product[];
  country?: CountryCode;
}) {
  const allAttrs = Array.from(
    new Set(products.flatMap((p) => p.specs.map((s) => s.attribute)))
  );
  const title = products.map((p) => p.title).join(" vs ");

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 overflow-x-auto">
      <h1 className="font-display text-2xl md:text-3xl mb-6">{title}</h1>

      <table className="w-full text-sm border-collapse min-w-[600px] bg-white rounded-lg border border-[var(--color-border)]">
        <thead>
          <tr>
            <th className="text-left py-3 px-4 w-44"></th>
            {products.map((p) => (
              <th key={p.id} className="text-left py-3 px-4 align-top">
                <ProductImage src={p.images[0]} alt={p.title} className="w-24 h-24 object-cover rounded-md mb-2" />
                <Link href={`/product/${p.slug}`} className="font-medium hover:text-[var(--color-teal)] block">
                  {p.title}
                </Link>
                <span className="text-xs font-normal text-[var(--color-slate-soft)]">{p.brand}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[var(--color-border)]">
            <td className="py-3 px-4 text-[var(--color-slate-soft)]">Best price</td>
            {products.map((p) => {
              const best = lowestOfferFor(p, country);
              return (
                <td key={p.id} className="py-3 px-4 font-mono font-semibold">
                  {formatPrice(best.price, best.country)}
                  <span className="text-[var(--color-slate-soft)] font-normal block text-xs">
                    {best.merchant} {best.discountPct ? `· ${best.discountPct}% off` : ""}
                  </span>
                </td>
              );
            })}
          </tr>
          <tr className="border-t border-[var(--color-border)]">
            <td className="py-3 px-4 text-[var(--color-slate-soft)]">Rating &amp; stock</td>
            {products.map((p) => {
              const best = lowestOfferFor(p, country);
              return (
                <td key={p.id} className="py-3 px-4 text-xs">
                  <div>{best.rating ? `${best.rating} ★ (${best.reviewCount?.toLocaleString() ?? 0})` : "—"}</div>
                  <div className={best.inStock ? "text-[var(--color-signal)]" : "text-rose-600"}>
                    {best.inStock ? "In stock" : "Out of stock"}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr className="border-t border-[var(--color-border)]">
            <td className="py-3 px-4 text-[var(--color-slate-soft)]">AI summary</td>
            {products.map((p) => {
              const summary = mockGenerate("COMPARISON_SUMMARY", {
                title: p.title,
                brand: p.brand,
                modelNumber: p.modelNumber,
                category: p.category,
                specs: p.specs,
              });
              return (
                <td key={p.id} className="py-3 px-4 text-xs text-[var(--color-slate)]">
                  {summary}
                </td>
              );
            })}
          </tr>
          {allAttrs.map((attr) => (
            <tr key={attr} className="border-t border-[var(--color-border)]">
              <td className="py-2.5 px-4 text-[var(--color-slate-soft)]">{attr}</td>
              {products.map((p) => {
                const val = p.specs.find((s) => s.attribute === attr)?.value;
                return (
                  <td key={p.id} className="py-2.5 px-4">
                    {val ?? "—"}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="border-t border-[var(--color-border)] bg-[var(--color-paper-dim)]/50">
            <td className="py-3 px-4 text-[var(--color-slate-soft)]">Buy best deal</td>
            {products.map((p) => {
              const best = lowestOfferFor(p, country);
              return (
                <td key={p.id} className="py-3 px-4">
                  <DealButton product={p} offer={best} country={country} />
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>

      <p className="mt-4 text-xs text-[var(--color-slate-soft)]">
        We may earn a commission when you buy through links on this site, at no extra cost to you.
      </p>
      <p className="mt-1 text-xs text-[var(--color-slate-soft)]">
        Prices and availability may change. Please confirm the final price on the seller&apos;s website.
      </p>
    </div>
  );
}
