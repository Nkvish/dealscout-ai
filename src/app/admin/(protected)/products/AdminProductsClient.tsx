"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ALL_CATEGORIES } from "@/lib/categories";
import { COUNTRIES, CountryCode } from "@/lib/countries";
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
  const [country, setCountry] = useState<CountryCode>("IN");
  const [merchant, setMerchant] = useState("Amazon");
  const [price, setPrice] = useState("2999");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isSponsored, setIsSponsored] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingLinkSlug, setEditingLinkSlug] = useState<string | null>(null);
  const [linkDraft, setLinkDraft] = useState("");
  const [merchantDraft, setMerchantDraft] = useState("Amazon");
  const [imageDraft, setImageDraft] = useState("");
  const [priceDraft, setPriceDraft] = useState("");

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
          country,
          merchant,
          price: Number(price),
          affiliateUrl,
          imageUrl,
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
      setAffiliateUrl("");
      setImageUrl("");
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
    patch: {
      status?: ProductStatus;
      isSponsored?: boolean;
      removed?: boolean;
      customAffiliateUrl?: string;
      customAffiliateMerchant?: string;
      customImageUrl?: string;
      customPrice?: number;
    }
  ) {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, ...patch }),
    });
    setEditingLinkSlug(null);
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
          {showAdd ? "Cancel" : "+ Add product / affiliate link"}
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
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as CountryCode)}
              className="rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              {Object.values(COUNTRIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.currency})
                </option>
              ))}
            </select>
            <select
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className="rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              {["Amazon", "Flipkart", "eBay", "Walmart", "AliExpress", "noon", "Myntra", "Croma"].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price"
              className="rounded border border-[var(--color-border)] px-3 py-2 font-mono"
            />
            <input
              type="url"
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
              placeholder="Affiliate link (e.g. https://amzn.to/...)"
              className="sm:col-span-2 rounded border border-[var(--color-border)] px-3 py-2"
            />
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Approved product image URL (optional)"
              className="sm:col-span-2 rounded border border-[var(--color-border)] px-3 py-2"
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
              const amazonOffer = p.offers.find((o) => o.merchant === "Amazon");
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
                    {editingLinkSlug === p.slug && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <select
                          value={merchantDraft}
                          onChange={(e) => setMerchantDraft(e.target.value)}
                          className="text-xs border border-[var(--color-border)] rounded px-2 py-1 bg-white"
                        >
                          {["Amazon", "noon", "Flipkart", "eBay", "Walmart"].map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                        <input
                          type="url"
                          value={linkDraft}
                          onChange={(e) => setLinkDraft(e.target.value)}
                          placeholder="Affiliate link (https://amzn.to/...)"
                          className="text-xs border border-[var(--color-border)] rounded px-2 py-1 w-48"
                        />
                        <input
                          type="number"
                          min={1}
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          placeholder="Price"
                          className="text-xs border border-[var(--color-border)] rounded px-2 py-1 w-20 font-mono"
                        />
                        <input
                          type="url"
                          value={imageDraft}
                          onChange={(e) => setImageDraft(e.target.value)}
                          placeholder="Approved image URL"
                          className="text-xs border border-[var(--color-border)] rounded px-2 py-1 w-48"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(p.slug, {
                              customAffiliateUrl: linkDraft,
                              customAffiliateMerchant: merchantDraft,
                              customImageUrl: imageDraft,
                              customPrice: priceDraft ? Number(priceDraft) : undefined,
                            })
                          }
                          className="text-xs bg-[var(--color-teal)] text-white px-2.5 py-1 rounded"
                        >
                          Save
                        </button>
                      </div>
                    )}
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
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLinkSlug(editingLinkSlug === p.slug ? null : p.slug);
                        setMerchantDraft("Amazon");
                        setLinkDraft(amazonOffer?.affiliateUrl ?? "");
                        setImageDraft(/^https?:\/\//.test(p.images[0] ?? "") ? p.images[0] : "");
                        setPriceDraft(amazonOffer ? String(amazonOffer.price) : "");
                      }}
                      className="text-[var(--color-ink)] hover:underline"
                    >
                      Edit offer/img
                    </button>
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
