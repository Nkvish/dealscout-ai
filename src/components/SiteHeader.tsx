import Link from "next/link";

const CATEGORIES = [
  { name: "Electronics", slug: "electronics" },
  { name: "Laptops", slug: "laptops" },
  { name: "Fitness", slug: "fitness" },
];

export default function SiteHeader() {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-ink)] text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="font-display text-xl tracking-tight">
            DealScout <span className="text-[var(--color-teal)]">AI</span>
          </Link>

          <form
            action="/search"
            className="hidden md:flex flex-1 max-w-md mx-8"
          >
            <input
              type="text"
              name="q"
              placeholder="Search products, brands, categories…"
              className="w-full rounded-md bg-[var(--color-ink-soft)] border border-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
            />
          </form>

          <nav className="hidden md:flex items-center gap-5 text-sm text-white/80">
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
  );
}
