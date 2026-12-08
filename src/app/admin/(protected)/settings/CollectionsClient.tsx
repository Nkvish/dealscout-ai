"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ManualCollection } from "@/lib/admin/catalogStore";

export default function CollectionsClient({
  collections,
  products,
}: {
  collections: ManualCollection[];
  products: { slug: string; title: string }[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await fetch("/api/admin/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, productSlugs: selectedSlugs }),
    });
    setSaving(false);
    setTitle("");
    setDescription("");
    setSelectedSlugs([]);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-lg border border-[var(--color-border)] bg-white p-5 space-y-3">
        <h3 className="font-display text-lg">Create manual product collection</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Collection title (e.g. Back to College 2026)"
            className="rounded border border-[var(--color-border)] px-3 py-2"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="rounded border border-[var(--color-border)] px-3 py-2"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto py-1">
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => toggleSlug(p.slug)}
              className={`text-xs px-2.5 py-1 rounded-full border ${
                selectedSlugs.includes(p.slug)
                  ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
                  : "border-[var(--color-border)]"
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="text-xs bg-[var(--color-ink)] text-white px-4 py-2 rounded-md"
        >
          {saving ? "Saving…" : "Create collection"}
        </button>
      </form>

      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5">
        <h3 className="font-display text-lg mb-3">Saved collections ({collections.length})</h3>
        <ul className="divide-y divide-[var(--color-border)] text-sm">
          {collections.map((c) => (
            <li key={c.id} className="py-2.5">
              <p className="font-medium">{c.title}</p>
              <p className="text-xs text-[var(--color-slate-soft)]">
                {c.description} · {c.productSlugs.length} products
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
