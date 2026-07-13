"use client";

import { useEffect, useState } from "react";
import { GeneratedContent } from "@/lib/ai/types";

type ContentState = GeneratedContent & { edited?: string; approved: boolean };

export default function ContentReviewClient({ slug }: { slug: string }) {
  const [items, setItems] = useState<ContentState[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/ai-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setItems(
        (data.content as GeneratedContent[]).map((c) => ({ ...c, approved: false }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate content");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  function toggleApprove(idx: number) {
    setItems((prev) =>
      prev ? prev.map((it, i) => (i === idx ? { ...it, approved: !it.approved } : it)) : prev
    );
  }

  function editContent(idx: number, value: string) {
    setItems((prev) => (prev ? prev.map((it, i) => (i === idx ? { ...it, edited: value } : it)) : prev));
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={generate}
          disabled={loading}
          className="text-sm bg-[var(--color-ink)] text-white px-4 py-2 rounded-md disabled:opacity-50"
        >
          {loading ? "Generating…" : "Regenerate all"}
        </button>
        <p className="text-xs text-[var(--color-slate-soft)]">
          Approvals here are UI-only until a database is connected (Phase 8) — they
          don&apos;t persist on refresh yet.
        </p>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <div className="space-y-4">
        {(items ?? []).map((item, idx) => (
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
                  onClick={() => toggleApprove(idx)}
                  className={`text-xs px-3 py-1 rounded-full border ${
                    item.approved
                      ? "bg-[var(--color-signal)] text-white border-[var(--color-signal)]"
                      : "border-[var(--color-border)] hover:border-[var(--color-ink)]"
                  }`}
                >
                  {item.approved ? "Approved" : "Approve"}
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
              defaultValue={item.content}
              onChange={(e) => editContent(idx, e.target.value)}
              rows={item.content.length > 200 ? 5 : 2}
              className="w-full text-sm border border-[var(--color-border)] rounded-md p-2 font-mono"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
