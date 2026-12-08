"use client";

import { useState } from "react";
import { GeneratedContent } from "@/lib/ai/types";

type ContentState = GeneratedContent & { edited?: string };

export default function ContentReviewClient({
  slug,
  initialItems,
}: {
  slug: string;
  initialItems: GeneratedContent[];
}) {
  const [items, setItems] = useState<ContentState[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/admin/ai-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setItems(data.content as GeneratedContent[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate content");
    } finally {
      setLoading(false);
    }
  }

  async function saveAll() {
    setSaving(true);
    setError(null);
    setSaveMessage(null);
    try {
      const payload = items.map((it) => ({
        type: it.type,
        content: it.edited ?? it.content,
        generatedAt: it.generatedAt,
        isApproved: it.isApproved,
        flaggedForReview: it.flaggedForReview,
        flagReasons: it.flagReasons,
      }));
      const res = await fetch("/api/admin/ai-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, items: payload }),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const data = await res.json();
      setItems(data.content as GeneratedContent[]);
      setSaveMessage("Saved edits and approvals.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  function toggleApprove(idx: number) {
    setSaveMessage(null);
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, isApproved: !it.isApproved } : it))
    );
  }

  function editContent(idx: number, value: string) {
    setSaveMessage(null);
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, edited: value } : it)));
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="text-sm bg-[var(--color-ink)] text-white px-4 py-2 rounded-md disabled:opacity-50"
        >
          {loading ? "Generating…" : items.length === 0 ? "Generate content" : "Regenerate all"}
        </button>
        <button
          type="button"
          onClick={saveAll}
          disabled={saving || items.length === 0}
          className="text-sm bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-4 py-2 rounded-md disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save edits & approvals"}
        </button>
        <p className="text-xs text-[var(--color-slate-soft)]">
          Changes persist to <code className="bg-[var(--color-paper-dim)] px-1 rounded">data/ai-content.local.json</code>.
        </p>
      </div>

      {error && <p className="text-sm text-rose-600 mb-4">{error}</p>}
      {saveMessage && <p className="text-sm text-[var(--color-signal)] mb-4">{saveMessage}</p>}

      {items.length === 0 ? (
        <p className="text-sm text-[var(--color-slate)]">
          No generated content cached for this product yet. Click &quot;Generate content&quot; above.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.type} className="rounded-lg border border-[var(--color-border)] bg-white p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">{item.type.replace(/_/g, " ")}</p>
                <div className="flex items-center gap-2">
                  {item.flaggedForReview && (
                    <span className="text-xs bg-[var(--color-amber-soft)] text-[var(--color-ink)] px-2 py-0.5 rounded">
                      Flagged
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleApprove(idx)}
                    className={`text-xs px-3 py-1 rounded-full border ${
                      item.isApproved
                        ? "bg-[var(--color-signal)] text-white border-[var(--color-signal)]"
                        : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
                    }`}
                  >
                    {item.isApproved ? "Approved" : "Approve"}
                  </button>
                </div>
              </div>

              {item.flaggedForReview && (
                <ul className="text-xs text-[var(--color-amber)] mb-2 list-disc list-inside">
                  {item.flagReasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}

              <textarea
                value={item.edited ?? item.content}
                onChange={(e) => editContent(idx, e.target.value)}
                rows={item.content.length > 200 ? 5 : 2}
                className="w-full text-sm border border-[var(--color-border)] rounded-md p-2 font-mono"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
