import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-[var(--color-slate)]">
        <p className="bg-[var(--color-amber-soft)] text-[var(--color-ink)] rounded-md px-3 py-2 inline-block mb-6">
          We may earn a commission when you buy through links on this site, at no extra cost to you.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-xs">
          <div>
            <p className="font-semibold text-[var(--color-ink)] mb-2 uppercase tracking-wider">Discover</p>
            <div className="flex flex-col gap-1.5">
              <Link href="/trending" className="hover:text-[var(--color-teal)]">Trending products</Link>
              <Link href="/best" className="hover:text-[var(--color-teal)]">Best products 2026</Link>
              <Link href="/guides" className="hover:text-[var(--color-teal)]">Buying guides</Link>
              <Link href="/brands" className="hover:text-[var(--color-teal)]">All brands</Link>
              <Link href="/compare" className="hover:text-[var(--color-teal)]">Compare products</Link>
            </div>
          </div>

          <div>
            <p className="font-semibold text-[var(--color-ink)] mb-2 uppercase tracking-wider">Tools</p>
            <div className="flex flex-col gap-1.5">
              <Link href="/search" className="hover:text-[var(--color-teal)]">Product search</Link>
              <Link href="/wishlist" className="hover:text-[var(--color-teal)]">Saved wishlist</Link>
              <Link href="/price-alerts" className="hover:text-[var(--color-teal)]">Price-drop alerts</Link>
              <Link href="/newsletter" className="hover:text-[var(--color-teal)]">Newsletter signup</Link>
            </div>
          </div>

          <div>
            <p className="font-semibold text-[var(--color-ink)] mb-2 uppercase tracking-wider">Compliance &amp; Trust</p>
            <div className="flex flex-col gap-1.5">
              <Link href="/affiliate-disclosure" className="hover:text-[var(--color-teal)]">Affiliate disclosure</Link>
              <Link href="/privacy-policy" className="hover:text-[var(--color-teal)]">Privacy policy</Link>
              <Link href="/cookie-policy" className="hover:text-[var(--color-teal)]">Cookie policy</Link>
              <Link href="/terms" className="hover:text-[var(--color-teal)]">Terms &amp; conditions</Link>
              <Link href="/disclaimer" className="hover:text-[var(--color-teal)]">Disclaimer</Link>
              <Link href="/contact" className="hover:text-[var(--color-teal)]">Contact</Link>
            </div>
          </div>
        </div>

        <p className="text-xs text-[var(--color-slate-soft)]">
          © {new Date().getFullYear()} DealScout AI. Prices and availability may change — confirm final price on the seller&apos;s site.
        </p>
      </div>
    </footer>
  );
}
