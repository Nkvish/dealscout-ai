"use client";

import {
  COMPARE_KEY,
  WISHLIST_KEY,
  toggleCompareSlug,
  toggleWishlistSlug,
  useSlugList,
} from "@/lib/clientStorage";

export default function ProductQuickActions({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const wishlist = useSlugList(WISHLIST_KEY);
  const compare = useSlugList(COMPARE_KEY);

  const isWishlisted = wishlist.includes(slug);
  const isCompared = compare.includes(slug);

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlistSlug(slug);
  }

  function handleCompare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompareSlug(slug);
    if (res.limitReached) {
      alert("You can compare up to 4 products at a time.");
    }
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`rounded-full px-2 py-1 text-xs font-medium border transition-colors ${
            isWishlisted
              ? "bg-rose-600 text-white border-rose-600"
              : "bg-white/95 text-[#10182b] border-[var(--color-border)] hover:border-rose-500"
          }`}
        >
          {isWishlisted ? "♥" : "♡"}
        </button>
        <button
          type="button"
          onClick={handleCompare}
          aria-label={isCompared ? "Remove from compare" : "Add to compare"}
          title={isCompared ? "Remove from compare" : "Add to compare"}
          className={`rounded-full px-2 py-1 text-[11px] font-medium border transition-colors ${
            isCompared
              ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
              : "bg-white/95 text-[#10182b] border-[var(--color-border)] hover:border-[var(--color-teal)]"
          }`}
        >
          {isCompared ? "✓ Compare" : "+ Compare"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleWishlist}
        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors ${
          isWishlisted
            ? "bg-rose-600 text-white border-rose-600"
            : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-rose-500"
        }`}
      >
        <span>{isWishlisted ? "♥" : "♡"}</span>
        <span>{isWishlisted ? "Saved in wishlist" : "Add to wishlist"}</span>
      </button>

      <button
        type="button"
        onClick={handleCompare}
        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors ${
          isCompared
            ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
            : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-teal)]"
        }`}
      >
        <span>{isCompared ? "✓ In comparison" : "+ Compare (up to 4)"}</span>
      </button>
    </div>
  );
}
