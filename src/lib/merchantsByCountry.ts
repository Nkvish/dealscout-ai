import { CountryCode } from "./countries";

// Which merchants are actually available/relevant in each market. This is
// what "multi-country" should mean — not the same 2 Indian sites with a
// different currency slapped on, but the retailers people in that country
// actually shop at. Used to decide which affiliate adapters to query for a
// given country and to explain to a visitor why a product might show
// "not available in your country" — a real e-commerce constraint, not a
// bug.
export const MERCHANTS_BY_COUNTRY: Record<CountryCode, string[]> = {
  IN: ["Amazon", "Flipkart", "Myntra", "Croma", "Reliance Digital", "Snapdeal"],
  AE: ["Amazon", "noon", "Sharaf DG"],
  SA: ["Amazon", "noon", "Extra", "Jarir"],
  US: ["Amazon", "eBay", "Walmart"],
  GB: ["Amazon", "eBay"],
  DE: ["Amazon", "AliExpress"],
};

export function merchantsAvailableIn(country: CountryCode): string[] {
  return MERCHANTS_BY_COUNTRY[country] ?? [];
}
