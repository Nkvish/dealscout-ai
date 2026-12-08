"use client";

import { useState } from "react";
import { CountryCode, DEFAULT_COUNTRY } from "@/lib/countries";

export default function NewsletterForm({
  country = DEFAULT_COUNTRY,
  compact = false,
}: {
  country?: CountryCode;
  compact?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<"weekly" | "daily">("weekly");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, country, frequency }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Subscription failed");
        return;
      }
      setStatus("success");
      setMessage(
        data.alreadySubscribed
          ? "You are already subscribed to DealScout AI updates."
          : "Subscribed! Watch your inbox for top verified price drops."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email for weekly deal drops"
          aria-label="Newsletter email"
          className="flex-1 rounded-md border border-[var(--color-border)] bg-white px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]"
        />
        {!compact && (
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value === "daily" ? "daily" : "weekly")}
            aria-label="Digest frequency"
            className="rounded-md border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)]"
          >
            <option value="weekly">Weekly digest</option>
            <option value="daily">Daily price drops</option>
          </select>
        )}
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-md bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 shrink-0"
        >
          {status === "loading" ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {message && (
        <p className={`text-xs ${status === "error" ? "text-rose-500" : "text-[var(--color-signal)]"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
