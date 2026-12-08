import Link from "next/link";
import { getSelectedCountry } from "@/lib/selectedCountry";
import { ALL_CATEGORIES } from "@/lib/categories";
import HeaderNavClient from "./HeaderNavClient";

export default async function SiteHeader() {
  const country = await getSelectedCountry();

  return (
    <>
      <div className="bg-[var(--color-amber-soft)] text-[var(--color-ink)] text-xs text-center py-1.5 px-4">
        Demo data — product names, prices, and offers are illustrative until real affiliate accounts are connected.{" "}
        <Link href="/affiliate-disclosure" className="underline hover:no-underline">
          Learn more
        </Link>
      </div>
      <header className="border-b border-[var(--color-border)] bg-[#10182b] text-white">
        <div className="max-w-6xl mx-auto px-4">
          <HeaderNavClient country={country} />

          <div className="flex gap-4 h-10 items-center text-sm text-white/70 overflow-x-auto">
            {ALL_CATEGORIES.map((c) => (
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
