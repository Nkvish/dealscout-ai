import Link from "next/link";
import { Product } from "@/lib/types";
import { lowestOfferFor } from "@/lib/mock-data";
import { CountryCode, DEFAULT_COUNTRY, formatPrice } from "@/lib/countries";
import PricePulse from "./PricePulse";
import ProductImage from "./ProductImage";
import ProductQuickActions from "./ProductQuickActions";

export default function ProductCard({
  product,
  country = DEFAULT_COUNTRY,
}: {
  product: Product;
  country?: CountryCode;
}) {
  const best = lowestOfferFor(product, country);
  const priceDropped =
    best.priceHistory.length > 1 &&
    best.priceHistory[best.priceHistory.length - 1].price <
      best.priceHistory[0].price;

  return (
    <div className="group relative flex flex-col rounded-lg border border-[var(--color-border)] bg-white overflow-hidden hover:shadow-md transition-shadow">
      <Link href={`/product/${product.slug}`} className="flex flex-col flex-1">
        <div className="aspect-square bg-[var(--color-paper-dim)] relative">
          <ProductImage
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isSponsored && (
              <span className="bg-[var(--color-ink)] text-white text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded">
                Sponsored
              </span>
            )}
            {priceDropped && (
              <span className="bg-[var(--color-signal)] text-white text-xs font-medium px-2 py-0.5 rounded">
                Price drop
              </span>
            )}
          </div>
          {product.trendScore >= 80 && (
            <span className="absolute top-2 right-2 bg-[var(--color-amber-soft)] text-[var(--color-ink)] text-xs font-medium px-2 py-0.5 rounded">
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

          {best.rating && (
            <p className="text-xs text-[var(--color-slate-soft)]">
              {best.rating} ★ ({best.reviewCount?.toLocaleString() ?? 0})
            </p>
          )}

          <div className="mt-auto flex items-end justify-between pt-2">
            <div>
              <p className="font-mono text-lg font-semibold text-[var(--color-ink)]">
                {formatPrice(best.price, best.country)}
              </p>
              {best.discountPct && (
                <p className="text-xs text-[var(--color-signal)] font-medium">
                  {best.discountPct}% off · {best.merchant}
                </p>
              )}
            </div>
            <PricePulse history={best.priceHistory} />
          </div>
        </div>
      </Link>

      <div className="px-4 pb-3 pt-1 border-t border-[var(--color-border)]/60 flex items-center justify-between">
        <ProductQuickActions slug={product.slug} compact />
      </div>
    </div>
  );
}
