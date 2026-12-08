"use client";

import Link from "next/link";
import { COMPARE_KEY, clearCompareSlugs, toggleCompareSlug, useSlugList } from "@/lib/clientStorage";
import { getProductBySlug } from "@/lib/mock-data";

export default function CompareTray() {
  const slugs = useSlugList(COMPARE_KEY);
  if (slugs.length === 0) return null;

  const compareHref =
    slugs.length === 2
      ? `/compare/${slugs[0]}-vs-${slugs[1]}`
      : `/compare?ids=${slugs.join(",")}`;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(94vw,680px)] rounded-xl border border-[var(--color-border)] bg-[var(--color-ink)] text-white shadow-2xl px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono uppercase tracking-wider text-[var(--color-teal)]">
            Compare ({slugs.length}/4)
          </span>
          {slugs.map((slug) => {
            const p = getProductBySlug(slug);
            return (
              <span
                key={slug}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1"
              >
                <span className="max-w-[130px] truncate">{p?.title ?? slug}</span>
                <button
                  type="button"
                  onClick={() => toggleCompareSlug(slug)}
                  aria-label={`Remove ${p?.title ?? slug} from comparison`}
                  className="text-white/60 hover:text-white"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={clearCompareSlugs}
            className="text-xs text-white/70 hover:text-white px-2 py-1"
          >
            Clear
          </button>
          <Link
            href={compareHref}
            className="rounded-md bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] px-3 py-1.5 text-xs font-medium text-white transition-colors"
          >
            Compare now →
          </Link>
        </div>
      </div>
    </div>
  );
}
