"use client";

import Link from "next/link";
import { COOKIE_CONSENT_KEY, setStoredValue, useStoredValue } from "@/lib/clientStorage";

export default function CookieConsent() {
  const status = useStoredValue(COOKIE_CONSENT_KEY, "pending");
  if (status !== "pending") return null;

  return (
    <div className="fixed bottom-4 right-4 z-30 max-w-sm rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-lg text-xs text-[var(--color-slate)]">
      <p className="mb-3 leading-relaxed">
        DealScout AI uses essential cookies for country/currency preferences and anonymous analytics.{" "}
        <Link href="/cookie-policy" className="text-[var(--color-teal)] underline">
          Cookie policy
        </Link>
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setStoredValue(COOKIE_CONSENT_KEY, "essential")}
          className="rounded border border-[var(--color-border)] px-3 py-1.5 hover:border-[var(--color-ink)]"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => setStoredValue(COOKIE_CONSENT_KEY, "accepted")}
          className="rounded bg-[var(--color-ink)] text-white px-3 py-1.5"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}
