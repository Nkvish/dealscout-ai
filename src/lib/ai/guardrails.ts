import { VerifiedProductAttributes } from "./types";

// Lightweight post-generation checks. These do NOT guarantee zero
// hallucination — that's what human approval in the admin panel is for —
// but they catch the most common failure modes automatically so an editor
// isn't reading every word of every generation from scratch.

const RATING_PATTERN = /\b\d(\.\d)?\s*(\/\s*5|out of 5|stars?)\b/i;
const CURRENCY_PATTERN = /(₹|Rs\.?|INR|\$|USD)\s?\d/i;
const AVAILABILITY_PATTERN = /\b(in stock|out of stock|sold out|available now)\b/i;

export function checkForHallucinationRisk(
  content: string,
  attrs: VerifiedProductAttributes
): { flagged: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (RATING_PATTERN.test(content)) {
    reasons.push("Mentions a star rating — ratings must come only from the reviews API, never AI text.");
  }
  if (CURRENCY_PATTERN.test(content)) {
    reasons.push("Mentions a price — prices must come only from the offers feed, never AI text.");
  }
  if (AVAILABILITY_PATTERN.test(content)) {
    reasons.push("Mentions stock/availability — availability must come only from the offers feed.");
  }

  // Spec-value sanity check: numbers in the content that don't trace back to
  // any verified spec value are a soft signal of an invented number (e.g. a
  // battery life or price not in specs). This is intentionally conservative
  // and only flags for human review, never auto-blocks.
  const verifiedNumbers = new Set(
    attrs.specs.flatMap((s) => s.value.match(/\d+(\.\d+)?/g) ?? [])
  );
  const contentNumbers = content.match(/\d+(\.\d+)?/g) ?? [];
  const unverified = contentNumbers.filter((n) => !verifiedNumbers.has(n));
  if (unverified.length > 2) {
    reasons.push(
      `Contains ${unverified.length} numeric values not traceable to verified specs — review for invented figures.`
    );
  }

  return { flagged: reasons.length > 0, reasons };
}
