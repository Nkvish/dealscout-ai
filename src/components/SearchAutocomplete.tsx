"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type AutocompleteData = {
  products: { slug: string; title: string; brand: string; category: string }[];
  categories: { slug: string; name: string }[];
  brands: { slug: string; name: string }[];
};

export default function SearchAutocomplete({
  defaultValue = "",
  placeholder = "Search products, brands, categories…",
  variant = "header",
}: {
  defaultValue?: string;
  placeholder?: string;
  variant?: "header" | "hero" | "page";
}) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<AutocompleteData | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/autocomplete?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as AutocompleteData;
        setResults(data);
        setOpen(true);
      } catch {
        // ignore abort
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  const hasMatches =
    results &&
    (results.products.length > 0 || results.categories.length > 0 || results.brands.length > 0);

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="flex w-full">
        <input
          type="text"
          name="q"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (val.trim().length < 2) {
              setOpen(false);
            }
          }}
          onFocus={() => {
            if (query.trim().length >= 2 && results) setOpen(true);
          }}
          placeholder={placeholder}
          autoComplete="off"
          aria-label="Search products"
          className={
            variant === "header"
              ? "w-full rounded-md bg-[var(--color-ink-soft)] border border-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
              : variant === "hero"
              ? "flex-1 rounded-l-md bg-white px-4 py-3 text-[#10182b] placeholder:text-[#6b7386] focus:outline-none"
              : "flex-1 rounded-l-md border border-[var(--color-border)] bg-white px-4 py-2.5 text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
          }
        />
        {variant !== "header" && (
          <button
            type="submit"
            className="bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-5 md:px-6 rounded-r-md font-medium transition-colors shrink-0"
          >
            Search
          </button>
        )}
      </form>

      {open && hasMatches && results && (
        <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-ink)] shadow-xl overflow-hidden text-sm">
          {results.products.length > 0 && (
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-slate-soft)]">
                Products
              </p>
              {results.products.map((p) => (
                <Link
                  key={p.slug}
                  href={`/product/${p.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between px-2 py-1.5 rounded hover:bg-[var(--color-paper-dim)]"
                >
                  <span className="font-medium truncate mr-2">{p.title}</span>
                  <span className="text-xs text-[var(--color-slate-soft)] shrink-0">{p.brand}</span>
                </Link>
              ))}
            </div>
          )}

          {results.brands.length > 0 && (
            <div className="border-t border-[var(--color-border)] p-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-slate-soft)]">
                Brands
              </p>
              <div className="flex flex-wrap gap-1.5 px-2 py-1">
                {results.brands.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/brand/${b.slug}`}
                    onClick={() => setOpen(false)}
                    className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-paper-dim)] hover:bg-[var(--color-teal)] hover:text-white"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.categories.length > 0 && (
            <div className="border-t border-[var(--color-border)] p-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-slate-soft)]">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5 px-2 py-1">
                {results.categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-paper-dim)] hover:bg-[var(--color-teal)] hover:text-white"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
