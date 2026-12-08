"use client";

import { useState } from "react";
import Link from "next/link";
import { CountryCode } from "@/lib/countries";
import { WISHLIST_KEY, useSlugList } from "@/lib/clientStorage";
import CountrySelector from "./CountrySelector";
import DarkModeToggle from "./DarkModeToggle";
import SearchAutocomplete from "./SearchAutocomplete";

const NAV_LINKS = [
  { href: "/trending", label: "Trending" },
  { href: "/best", label: "Best 2026" },
  { href: "/guides", label: "Guides" },
  { href: "/brands", label: "Brands" },
  { href: "/compare", label: "Compare" },
  { href: "/price-alerts", label: "Alerts" },
];

export default function HeaderNavClient({ country }: { country: CountryCode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wishlistCount = useSlugList(WISHLIST_KEY).length;

  return (
    <>
      <div className="flex items-center justify-between h-16 gap-3">
        <Link href="/" className="font-display text-xl tracking-tight shrink-0 text-white">
          DealScout <span className="text-[var(--color-teal)]">AI</span>
        </Link>

        <div className="hidden md:flex flex-1 max-w-md">
          <SearchAutocomplete variant="header" />
        </div>

        <nav className="hidden lg:flex items-center gap-4 text-sm text-white/80 shrink-0">
          <CountrySelector current={country} />
          <DarkModeToggle />
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-white whitespace-nowrap">
              {l.label}
            </Link>
          ))}
          <Link href="/wishlist" className="hover:text-white whitespace-nowrap">
            Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
          </Link>
          <Link href="/admin" className="hover:text-white whitespace-nowrap">
            Admin
          </Link>
        </nav>

        <div className="flex lg:hidden items-center gap-2">
          <CountrySelector current={country} />
          <DarkModeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="border border-white/15 bg-white/10 rounded-md px-2.5 py-1.5 text-xs text-white"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden pb-4 space-y-3 border-t border-white/10 pt-3">
          <div className="md:hidden">
            <SearchAutocomplete variant="header" />
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-white/85">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="hover:text-white px-2 py-1 rounded bg-white/5"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="hover:text-white px-2 py-1 rounded bg-white/5"
            >
              Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
            </Link>
            <Link
              href="/newsletter"
              onClick={() => setMenuOpen(false)}
              className="hover:text-white px-2 py-1 rounded bg-white/5"
            >
              Newsletter
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="hover:text-white px-2 py-1 rounded bg-white/5"
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
