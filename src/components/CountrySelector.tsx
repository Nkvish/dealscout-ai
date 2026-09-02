"use client";

import { useRouter } from "next/navigation";
import { COUNTRIES, COUNTRY_COOKIE, CountryCode } from "@/lib/countries";

export default function CountrySelector({ current }: { current: CountryCode }) {
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    // 1 year, root path — read server-side by src/lib/selectedCountry.ts
    document.cookie = `${COUNTRY_COOKIE}=${value}; path=/; max-age=${60 * 60 * 24 * 365}`;
    router.refresh();
  }

  return (
    <select
      value={current}
      onChange={handleChange}
      aria-label="Select country"
      className="bg-[var(--color-ink-soft)] border border-white/10 rounded-md text-xs text-white/80 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
    >
      {Object.values(COUNTRIES).map((c) => (
        <option key={c.code} value={c.code} className="text-black">
          {c.name}
        </option>
      ))}
    </select>
  );
}
