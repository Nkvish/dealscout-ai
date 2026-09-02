import { cookies, headers } from "next/headers";
import { CountryCode, DEFAULT_COUNTRY, COUNTRY_COOKIE, isCountryCode } from "./countries";
import { mapGeoCountry } from "./geoCountry";

// Server-side read of the visitor's selected country. Priority:
// 1. Explicit cookie (set by CountrySelector, or by proxy.ts on a prior
//    request once geo-detection has run)
// 2. Geo-IP header, read directly here too — proxy.ts's cookie only takes
//    effect starting the *next* request (Set-Cookie can't retroactively
//    change the request that's already being rendered), so without this
//    fallback a first-time visitor's very first page would still show the
//    default country for one full page load.
// 3. DEFAULT_COUNTRY (India)
export async function getSelectedCountry(): Promise<CountryCode> {
  const store = await cookies();
  const cookieValue = store.get(COUNTRY_COOKIE)?.value;
  if (isCountryCode(cookieValue)) return cookieValue;

  const headerStore = await headers();
  const geoDetected = mapGeoCountry(headerStore.get("x-vercel-ip-country"));
  if (geoDetected) return geoDetected;

  return DEFAULT_COUNTRY;
}
