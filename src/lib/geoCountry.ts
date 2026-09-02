import { CountryCode, isCountryCode } from "./countries";

// Shared between src/proxy.ts (edge middleware, reads from a NextRequest)
// and src/lib/selectedCountry.ts (server components, reads from next/headers)
// so both agree on the same detected country from the same header.
const GEO_FALLBACK: Record<string, CountryCode> = {
  KW: "AE", QA: "AE", BH: "AE", OM: "AE",
  FR: "DE", ES: "DE", IT: "DE", NL: "DE", BE: "DE", AT: "DE", IE: "DE", PT: "DE",
};

export function mapGeoCountry(ipCountry: string | null | undefined): CountryCode | null {
  if (!ipCountry) return null;
  if (isCountryCode(ipCountry)) return ipCountry;
  return GEO_FALLBACK[ipCountry] ?? null;
}
