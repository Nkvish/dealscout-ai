// Estimated commission rates by merchant, used only to produce an *estimate*
// on the revenue dashboard until each affiliate network's own reporting API
// confirms actual conversions/commissions (see CommissionReport in the
// Prisma schema). These are illustrative defaults, editable here by an
// admin — the spec's "Set commission estimates" admin feature.
export const COMMISSION_RATES: Record<string, number> = {
  Amazon: 0.04,
  Flipkart: 0.05,
  eBay: 0.03,
  Walmart: 0.04,
  AliExpress: 0.06,
};

export function estimateCommission(merchant: string, price: number): number {
  const rate = COMMISSION_RATES[merchant] ?? 0.03;
  return price * rate;
}
