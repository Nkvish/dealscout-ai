import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";

export const DEFAULT_COMMISSION_RATES: Record<string, number> = {
  Amazon: 0.04,
  Flipkart: 0.05,
  eBay: 0.03,
  Walmart: 0.04,
  AliExpress: 0.06,
  Myntra: 0.07,
  Croma: 0.03,
  "Reliance Digital": 0.03,
  Snapdeal: 0.05,
  noon: 0.04,
  "Sharaf DG": 0.03,
  Extra: 0.03,
  Jarir: 0.03,
};

const RATES_FILE = "commission-rates.local.json";

export async function getCommissionRates(): Promise<Record<string, number>> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const row = await prisma.appSetting.findUnique({ where: { key: "commission_rates" } });
      if (row && typeof row.value === "object" && row.value !== null) {
        return { ...DEFAULT_COMMISSION_RATES, ...(row.value as Record<string, number>) };
      }
    } catch {
      // fallback
    }
  }
  const saved = readLocalJson<Record<string, number>>(RATES_FILE, {});
  return { ...DEFAULT_COMMISSION_RATES, ...saved };
}

export async function saveCommissionRates(rates: Record<string, number>): Promise<void> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.appSetting.upsert({
        where: { key: "commission_rates" },
        update: { value: rates },
        create: { key: "commission_rates", value: rates },
      });
      return;
    } catch {
      // fallback
    }
  }
  writeLocalJson(RATES_FILE, rates);
}

export function estimateCommission(
  merchant: string,
  price: number,
  rates: Record<string, number> = DEFAULT_COMMISSION_RATES
): number {
  const rate = rates[merchant] ?? 0.03;
  return price * rate;
}
