import { amazonAdapter } from "./amazon";
import { flipkartAdapter } from "./flipkart";
import { ebayAdapter } from "./ebay";
import { walmartAdapter } from "./walmart";
import { aliexpressAdapter } from "./aliexpress";
import { myntraAdapter } from "./myntra";
import { cromaAdapter } from "./croma";
import { relianceDigitalAdapter } from "./reliancedigital";
import { snapdealAdapter } from "./snapdeal";
import { noonAdapter } from "./noon";
import { sharafDgAdapter } from "./sharafdg";
import { extraAdapter } from "./extra";
import { jarirAdapter } from "./jarir";
import { AffiliateAdapter } from "./types";

// Registry of active adapters. Every adapter shares the same interface
// (types.ts) and the same UTM/tracking builder (utm.ts), so the frontend
// and revenue dashboard never need to know which merchant they're dealing
// with — they just call getAdapter(merchantName). See
// src/lib/merchantsByCountry.ts for which of these actually serve which
// country.
export const affiliateAdapters: AffiliateAdapter[] = [
  amazonAdapter,
  flipkartAdapter,
  ebayAdapter,
  walmartAdapter,
  aliexpressAdapter,
  myntraAdapter,
  cromaAdapter,
  relianceDigitalAdapter,
  snapdealAdapter,
  noonAdapter,
  sharafDgAdapter,
  extraAdapter,
  jarirAdapter,
];

export function getAdapter(merchantName: string): AffiliateAdapter | undefined {
  return affiliateAdapters.find((a) => a.merchantName === merchantName);
}

export function configuredAdapters(): AffiliateAdapter[] {
  return affiliateAdapters.filter((a) => a.isConfigured());
}
