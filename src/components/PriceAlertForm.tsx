"use client";

import { useState } from "react";
import { CountryCode, COUNTRIES } from "@/lib/countries";

export default function PriceAlertForm({
  productSlug,
  productTitle,
  suggestedPrice,
  country,
}: {
  productSlug: string;
  productTitle: string;
  suggestedPrice: number;
  country: CountryCode;
}) {
  const [email, setEmail] = useState("");
  const [targetPrice, setTargetPrice] = useState(String(Math.round(suggestedPrice * 0.9)));
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          productSlug,
          targetPrice: Number(targetPrice),
          country,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not create alert");
        return;
      }
      setStatus("success");
      setMessage(
        `Price alert active for ${productTitle} (${COUNTRIES[country].symbol}${Number(
          targetPrice
        ).toLocaleString()}).`
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-[var(--color-border)] bg-white p-4">
      <p className="text-sm font-medium mb-1">Get a price-drop alert</p>
      <p className="text-xs text-[var(--color-slate-soft)] mb-3">
        Email me if {productTitle} drops to or below my target price ({COUNTRIES[country].currency}).
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email for price alert"
          className="flex-1 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
        />
        <input
          type="number"
          min={1}
          required
          value={targetPrice}
          onChange={(e) => setTargetPrice(e.target.value)}
          aria-label="Target price"
          className="w-28 rounded-md border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-md bg-[var(--color-ink)] text-white px-4 py-2 text-xs font-medium hover:opacity-90 disabled:opacity-50 shrink-0"
        >
          {status === "submitting" ? "Saving…" : "Notify me"}
        </button>
      </div>
      {message && (
        <p
          className={`mt-2 text-xs ${
            status === "error" ? "text-rose-600" : "text-[var(--color-signal)]"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
