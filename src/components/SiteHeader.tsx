import Link from "next/link";
import CountrySelector from "./CountrySelector";
import { getSelectedCountry } from "@/lib/selectedCountry";

const CATEGORIES = [
  { name: "Electronics", slug: "electronics" },
  { name: "Mobile phones", slug: "mobile-phones" },
  { name: "Laptops", slug: "laptops" },
  { name: "Home appliances", slug: "home-appliances" },
  { name: "Fashion", slug: "fashion" },
  { name: "Beauty", slug: "beauty" },
  { name: "Fitness", slug: "fitness" },
  { name: "Gaming", slug: "gaming" },
  { name: "Kitchen", slug: "kitchen" },
  { name: "Smart home", slug: "smart-home" },
];

export default async function SiteHeader() {
  const country = await getSelectedCountry();

  return (
    <>
      <div className="bg-[var(--color-amber-soft)] text-[var(--color-ink)] text-xs text-center py-1.5 px-4">
        Demo data — product names, prices, and offers are illustrative until real affiliate accounts are connected.{" "}
        <a href="/affiliate-disclosure" className="underline hover:no-underline">Learn more</a>
      </div>
      <header className="border-b border-[var(--color-border)] bg-[var(--color-ink)] text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" className="font-display text-xl tracking-tight shrink-0">
            DealScout <span className="text-[var(--color-teal)]">AI</span>
          </Link>

          <form
            action="/search"
            className="hidden md:flex flex-1 max-w-md"
          >
            <input
              type="text"
              name="q"
              placeholder="Search products, brands, categories…"
              className="w-full rounded-md bg-[var(--color-ink-soft)] border border-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
            />
          </form>

          <nav className="hidden md:flex items-center gap-4 text-sm text-white/80 shrink-0">
            <CountrySelector current={country} />
            <Link href="/trending" className="hover:text-white">Trending</Link>
            <Link href="/wishlist" className="hover:text-white">Wishlist</Link>
            <Link href="/admin" className="hover:text-white">Admin</Link>
          </nav>
        </div>

        <div className="flex gap-4 h-10 items-center text-sm text-white/70 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="whitespace-nowrap hover:text-white"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
    </>
  );
}
