import Link from "next/link";
import { Product } from "@/lib/types";
import { lowestOfferFor } from "@/lib/mock-data";
import PricePulse from "./PricePulse";

export default function ProductCard({ product }: { product: Product }) {
  const best = lowestOfferFor(product);
  const priceDropped =
    product.priceHistory.length > 1 &&
    product.priceHistory[product.priceHistory.length - 1].price <
      product.priceHistory[0].price;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col rounded-lg border border-[var(--color-border)] bg-white overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="aspect-square bg-[var(--color-paper-dim)] relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover"
        />
        {priceDropped && (
          <span className="absolute top-2 left-2 bg-[var(--color-signal)] text-white text-xs font-medium px-2 py-1 rounded">
            Price drop
          </span>
        )}
        {product.trendScore >= 80 && (
          <span className="absolute top-2 right-2 bg-[var(--color-amber-soft)] text-[var(--color-ink)] text-xs font-medium px-2 py-1 rounded">
            🔥 Trending
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <p className="text-xs text-[var(--color-slate-soft)] uppercase tracking-wide">
          {product.brand}
        </p>
        <h3 className="font-display text-base leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-teal)] transition-colors">
          {product.title}
        </h3>

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="font-mono text-lg font-semibold text-[var(--color-ink)]">
              ₹{best.price.toLocaleString("en-IN")}
            </p>
            {best.discountPct && (
              <p className="text-xs text-[var(--color-signal)] font-medium">
                {best.discountPct}% off · {best.merchant}
              </p>
            )}
          </div>
          <PricePulse history={product.priceHistory} />
        </div>
      </div>
    </Link>
  );
}
