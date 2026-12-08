"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ALL_CATEGORIES } from "@/lib/categories";
import { Product, ProductStatus } from "@/lib/types";
import { lowestOfferFor } from "@/lib/mock-data";

type ProductRow = {
  product: Product;
  bestPrice: number;
  flagged: number;
  approved: number;
  totalContent: number;
};

export default function AdminProductsClient({ rows }: { rows: ProductRow[] }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [categorySlug, setCategorySlug] = useState(ALL_CATEGORIES[0].slug);
  const [price, setPrice] = useState("2999");
  const [isSponsored, setIsSponsored] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          brand,
          modelNumber,
          categorySlug,
          price: Number(price),
          isSponsored,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create product");
        return;
      }
      setTitle("");
      setBrand("");
      setModelNumber("");
      setShowAdd(false);
      router.refresh();
    } catch {
      setError("Network error creating product");
    } finally {
      setSaving(false);
    }
  }

  async function updateProduct(
    slug: string,
    patch: { status?: ProductStatus; isSponsored?: boolean; removed?: boolean }
  ) {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, ...patch }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="text-xs bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-3.5 py-2 rounded-md font-medium"
        >
          {showAdd ? "Cancel" : "+ Add product"}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-lg border border-[var(--color-border)] bg-white p-5 space-y-3">
          <h3 className="font-display text-base">Add new product</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Product title"
              className="rounded border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Brand name"
              className="rounded border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="text"
              value={modelNumber}
              onChange={(e) => setModelNumber(e.target.value)}
              placeholder="Model number (optional)"
              className="rounded border border-[var(--color-border)] px-3 py-2"
            />
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              {ALL_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Base price (INR)"
              className="rounded border border-[var(--color-border)] px-3 py-2 font-mono"
            />
            <label className="inline-flex items-center gap-2 px-2">
              <input
                type="checkbox"
                checked={isSponsored}
                onChange={(e) => setIsSponsored(e.target.checked)}
                className="accent-[var(--color-teal)]"
              />
              <span>Sponsored placement (disclosed)</span>
            </label>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="text-xs bg-[var(--color-ink)] text-white px-4 py-2 rounded-md disabled:opacity-50"
          >
            {saving ? "Adding…" : "Save product"}
          </button>
        </form>
      )}

      <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
            <tr>
              <th className="px-4 py-2 font-medium">Product</th>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Best price</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Sponsored</th>
              <th className="px-4 py-2 font-medium">AI content</th>
              <th className="px-4 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ product: p, bestPrice, flagged, approved, totalContent }) => {
              const fallbackBest = bestPrice || lowestOfferFor(p).price;
              return (
                <tr key={p.id} className="border-t border-[var(--color-border)]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/product/${p.slug}`}
                      target="_blank"
                      className="font-medium hover:text-[var(--color-teal)]"
                    >
                      {p.title}
                    </Link>
                    <span className="block text-xs text-[var(--color-slate-soft)]">{p.brand}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">{p.category}</td>
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                    ₹{fallbackBest.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={p.status ?? "PUBLISHED"}
                      onChange={(e) =>
                        updateProduct(p.slug, { status: e.target.value as ProductStatus })
                      }
                      aria-label={`Status for ${p.title}`}
                      className="text-xs rounded border border-[var(--color-border)] bg-white px-2 py-1"
                    >
                      <option value="PUBLISHED">Published</option>
                      <option value="PENDING_REVIEW">Pending review</option>
                      <option value="DRAFT">Draft</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <button
                      type="button"
                      onClick={() => updateProduct(p.slug, { isSponsored: !p.isSponsored })}
                      className={`px-2 py-0.5 rounded border text-xs ${
                        p.isSponsored
                          ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                          : "border-[var(--color-border)] text-[var(--color-slate-soft)]"
                      }`}
                    >
                      {p.isSponsored ? "Sponsored" : "Organic"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {totalContent === 0 ? (
                      <span className="text-[var(--color-slate-soft)]">Not generated</span>
                    ) : flagged > 0 ? (
                      <span className="text-[var(--color-amber)]">{flagged} flagged</span>
                    ) : (
                      <span className="text-[var(--color-signal)]">
                        {approved}/{totalContent} approved
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap space-x-3">
                    <Link
                      href={`/admin/products/${p.slug}/content`}
                      className="text-[var(--color-teal)] hover:underline"
                    >
                      Review AI →
                    </Link>
                    <button
                      type="button"
                      onClick={() => updateProduct(p.slug, { removed: true })}
                      className="text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
