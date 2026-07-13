import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-[var(--color-slate)]">
        <p className="bg-[var(--color-amber-soft)] text-[var(--color-ink)] rounded-md px-3 py-2 inline-block mb-6">
          We may earn a commission when you buy through links on this site, at no extra cost to you.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/affiliate-disclosure" className="hover:text-[var(--color-teal)]">Affiliate disclosure</Link>
          <Link href="/privacy-policy" className="hover:text-[var(--color-teal)]">Privacy policy</Link>
          <Link href="/cookie-policy" className="hover:text-[var(--color-teal)]">Cookie policy</Link>
          <Link href="/terms" className="hover:text-[var(--color-teal)]">Terms &amp; conditions</Link>
          <Link href="/disclaimer" className="hover:text-[var(--color-teal)]">Disclaimer</Link>
          <Link href="/contact" className="hover:text-[var(--color-teal)]">Contact</Link>
        </div>
        <p className="mt-6 text-xs text-[var(--color-slate-soft)]">
          © {new Date().getFullYear()} DealScout AI. Prices and availability may change — confirm final price on the seller&apos;s site.
        </p>
      </div>
    </footer>
  );
}
