"use client";

import Link from "next/link";
import { getAllProducts } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";
import { WISHLIST_KEY, useSlugList } from "@/lib/clientStorage";

export default function WishlistPage() {
  const slugs = useSlugList(WISHLIST_KEY);
  const products = getAllProducts().filter((p) => slugs.includes(p.slug));

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-2">
        <h1 className="font-display text-3xl">Your wishlist</h1>
        <Link href="/price-alerts" className="text-sm text-[var(--color-teal)] hover:underline">
          Manage email price-drop alerts →
        </Link>
      </div>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Saved on this device. Tap the heart icon on any product to add or remove items.
      </p>

      {products.length === 0 ? (
        <p className="text-sm text-[var(--color-slate)]">
          Nothing saved yet. Browse{" "}
          <Link href="/trending" className="text-[var(--color-teal)] hover:underline">
            trending products
          </Link>{" "}
          and tap the heart icon to add items here.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
