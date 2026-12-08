"use client";

import { Offer, Product } from "@/lib/types";
import { CountryCode } from "@/lib/countries";

export default function DealButton({
  product,
  offer,
  country,
}: {
  product: Product;
  offer: Offer;
  country?: CountryCode;
}) {
  function trackClick() {
    const payload = JSON.stringify({
      productSlug: product.slug,
      productTitle: product.title,
      category: product.category,
      merchant: offer.merchant,
      price: offer.price,
      country: country ?? offer.country,
    });

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/track-click", blob);
    } else {
      fetch("/api/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }
  }

  return (
    <a
      href={offer.affiliateUrl}
      target="_blank"
      rel="nofollow sponsored noopener"
      onClick={trackClick}
      className="inline-block bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white text-xs font-medium px-3 py-1.5 rounded transition-colors"
    >
      View deal
    </a>
  );
}
