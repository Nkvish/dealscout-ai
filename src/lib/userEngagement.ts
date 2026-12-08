import { getPrisma } from "@/lib/db";
import { readLocalJson, writeLocalJson } from "@/lib/localJsonStore";
import { CountryCode } from "@/lib/countries";

const ALERTS_FILE = "price-alerts.local.json";
const NEWSLETTER_FILE = "newsletter.local.json";

export type PriceAlertRecord = {
  id: string;
  email: string;
  productSlug: string;
  productTitle: string;
  targetPrice: number;
  country: CountryCode;
  isActive: boolean;
  createdAt: string;
};

export type NewsletterRecord = {
  id: string;
  email: string;
  country: CountryCode;
  frequency: "weekly" | "daily";
  isActive: boolean;
  subscribedAt: string;
};

export async function readPriceAlerts(): Promise<PriceAlertRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.priceAlert.findMany({
        orderBy: { createdAt: "desc" },
      });
      return rows.map((r) => ({
        id: r.id,
        email: r.email,
        productSlug: r.productSlug,
        productTitle: r.productTitle,
        targetPrice: Number(r.targetPrice),
        country: (r.country as CountryCode) || "IN",
        isActive: r.isActive,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<PriceAlertRecord[]>(ALERTS_FILE, []);
}

export async function createPriceAlert(
  input: Omit<PriceAlertRecord, "id" | "isActive" | "createdAt">
): Promise<PriceAlertRecord> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const product = await prisma.product.findUnique({ where: { slug: input.productSlug } });
      const created = await prisma.priceAlert.create({
        data: {
          email: input.email,
          productId: product?.id,
          productSlug: input.productSlug,
          productTitle: input.productTitle,
          targetPrice: input.targetPrice,
          country: input.country,
          isActive: true,
        },
      });
      return {
        id: created.id,
        email: created.email,
        productSlug: created.productSlug,
        productTitle: created.productTitle,
        targetPrice: Number(created.targetPrice),
        country: (created.country as CountryCode) || "IN",
        isActive: created.isActive,
        createdAt: created.createdAt.toISOString(),
      };
    } catch {
      // fallback
    }
  }

  const alerts = readLocalJson<PriceAlertRecord[]>(ALERTS_FILE, []);
  const record: PriceAlertRecord = {
    ...input,
    id: `pa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  alerts.unshift(record);
  writeLocalJson(ALERTS_FILE, alerts);
  return record;
}

export async function deactivatePriceAlert(id: string): Promise<boolean> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.priceAlert.update({
        where: { id },
        data: { isActive: false },
      });
      return true;
    } catch {
      // fallback
    }
  }

  const alerts = readLocalJson<PriceAlertRecord[]>(ALERTS_FILE, []);
  let found = false;
  const updated = alerts.map((a) => {
    if (a.id === id) {
      found = true;
      return { ...a, isActive: false };
    }
    return a;
  });
  if (found) writeLocalJson(ALERTS_FILE, updated);
  return found;
}

export async function readNewsletterSubscribers(): Promise<NewsletterRecord[]> {
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.newsletter.findMany({
        orderBy: { subscribedAt: "desc" },
      });
      return rows.map((r) => ({
        id: r.id,
        email: r.email,
        country: (r.country as CountryCode) || "IN",
        frequency: r.frequency === "daily" ? "daily" : "weekly",
        isActive: r.isActive,
        subscribedAt: r.subscribedAt.toISOString(),
      }));
    } catch {
      // fallback
    }
  }
  return readLocalJson<NewsletterRecord[]>(NEWSLETTER_FILE, []);
}

export async function subscribeNewsletter(
  email: string,
  country: CountryCode,
  frequency: "weekly" | "daily" = "weekly"
): Promise<{ record: NewsletterRecord; alreadySubscribed: boolean }> {
  const normalized = email.trim().toLowerCase();
  const prisma = getPrisma();
  if (prisma) {
    try {
      const existing = await prisma.newsletter.findUnique({ where: { email: normalized } });
      if (existing) {
        return {
          record: {
            id: existing.id,
            email: existing.email,
            country: (existing.country as CountryCode) || "IN",
            frequency: existing.frequency === "daily" ? "daily" : "weekly",
            isActive: existing.isActive,
            subscribedAt: existing.subscribedAt.toISOString(),
          },
          alreadySubscribed: true,
        };
      }
      const created = await prisma.newsletter.create({
        data: { email: normalized, country, frequency, isActive: true },
      });
      return {
        record: {
          id: created.id,
          email: created.email,
          country: (created.country as CountryCode) || "IN",
          frequency: created.frequency === "daily" ? "daily" : "weekly",
          isActive: created.isActive,
          subscribedAt: created.subscribedAt.toISOString(),
        },
        alreadySubscribed: false,
      };
    } catch {
      // fallback
    }
  }

  const subs = readLocalJson<NewsletterRecord[]>(NEWSLETTER_FILE, []);
  const existing = subs.find((s) => s.email.toLowerCase() === normalized);
  if (existing) {
    return { record: existing, alreadySubscribed: true };
  }
  const record: NewsletterRecord = {
    id: `nl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    email: normalized,
    country,
    frequency,
    isActive: true,
    subscribedAt: new Date().toISOString(),
  };
  subs.unshift(record);
  writeLocalJson(NEWSLETTER_FILE, subs);
  return { record, alreadySubscribed: false };
}

export async function sendAlertConfirmationEmail(
  email: string,
  subject: string,
  html: string
): Promise<{ sent: boolean; mode: "resend" | "mock" }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, mode: "mock" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "DealScout AI <alerts@dealscout.local>",
        to: [email],
        subject,
        html,
      }),
    });
    return { sent: res.ok, mode: "resend" };
  } catch {
    return { sent: false, mode: "resend" };
  }
}
