export type CountryCode = "IN" | "AE" | "SA" | "US" | "GB" | "DE";

export type CountryConfig = {
  code: CountryCode;
  name: string;
  currency: string;
  symbol: string;
  locale: string;
};

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  IN: { code: "IN", name: "India", currency: "INR", symbol: "₹", locale: "en-IN" },
  AE: { code: "AE", name: "UAE", currency: "AED", symbol: "AED ", locale: "en-AE" },
  SA: { code: "SA", name: "Saudi Arabia", currency: "SAR", symbol: "SAR ", locale: "en-SA" },
  US: { code: "US", name: "United States", currency: "USD", symbol: "$", locale: "en-US" },
  GB: { code: "GB", name: "United Kingdom", currency: "GBP", symbol: "£", locale: "en-GB" },
  DE: { code: "DE", name: "Germany (EU)", currency: "EUR", symbol: "€", locale: "de-DE" },
};

export const DEFAULT_COUNTRY: CountryCode = "IN";
export const COUNTRY_COOKIE = "dealscout_country";

export function formatPrice(price: number, country: CountryCode): string {
  const cfg = COUNTRIES[country];
  return `${cfg.symbol}${price.toLocaleString(cfg.locale)}`;
}

export function isCountryCode(value: string | undefined): value is CountryCode {
  return Boolean(value && value in COUNTRIES);
}
