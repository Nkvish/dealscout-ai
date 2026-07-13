"use client";

import { useEffect, useState } from "react";
import { getAllProducts } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";

const STORAGE_KEY = "dealscout:wishlist";

// Client-only for now: reads/writes a locally-stored list of product slugs.
// Once auth (NextAuth) lands in a later phase, swap this for the Wishlist
// Prisma model + a server action, keeping the same UI.
export default function WishlistPage() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setSlugs(raw ? JSON.parse(raw) : []);
    } catch {
      setSlugs([]);
    }
    setLoaded(true);
  }, []);

  const products = getAllProducts().filter((p) => slugs.includes(p.slug));

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl mb-2">Your wishlist</h1>
      <p className="text-sm text-[var(--color-slate-soft)] mb-8">
        Saved on this device. Sign in (coming soon) to sync across devices and
        get price-drop alerts.
      </p>

      {!loaded ? null : products.length === 0 ? (
        <p className="text-sm text-[var(--color-slate)]">
          Nothing saved yet. Browse{" "}
          <a href="/trending" className="text-[var(--color-teal)] hover:underline">
            trending products
          </a>{" "}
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
