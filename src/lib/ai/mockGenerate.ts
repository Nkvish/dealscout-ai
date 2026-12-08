import { AiContentType, VerifiedProductAttributes } from "./types";

// Deterministic, template-based fallback used when OPENAI_API_KEY is unset.
// It only ever reads from `attrs` (verified specs), so it's structurally
// incapable of inventing a price/rating/stock claim — same guarantee the
// real prompt enforces, just without an LLM in the loop.

function topSpecs(attrs: VerifiedProductAttributes, n = 2) {
  return attrs.specs.slice(0, n).map((s) => s.value);
}

export function mockGenerate(type: AiContentType, attrs: VerifiedProductAttributes): string {
  const [spec1, spec2] = topSpecs(attrs);
  const specList = attrs.specs.map((s) => s.attribute).join(", ");

  switch (type) {
    case "DESCRIPTION":
      return `The ${attrs.title} from ${attrs.brand} is built around ${spec1 ?? "its core specification"}${
        spec2 ? ` and ${spec2}` : ""
      }. It's positioned in the ${attrs.category} category, with a spec sheet covering ${specList}. [Mock content — connect OPENAI_API_KEY for full editorial generation.]`;

    case "SUMMARY":
      return `${attrs.title}: a ${attrs.category.toLowerCase()} product from ${attrs.brand} built around ${spec1 ?? "its listed specs"}.`;

    case "PROS_CONS":
      return JSON.stringify({
        pros: attrs.specs.slice(0, 3).map((s) => `${s.attribute}: ${s.value}`),
        cons: [
          "Full editorial pros/cons require OPENAI_API_KEY to be set",
          "Mock mode only restates spec sheet, not real tradeoffs",
        ],
      });

    case "BUYING_GUIDE":
      return `Consider the ${attrs.title} if the ${specList} spec profile matches what you need. Before buying, compare it against alternatives in ${attrs.category} on the specs that matter most to you. [Mock content — connect OPENAI_API_KEY for a full buying guide.]`;

    case "BUYER_GUIDANCE":
      return JSON.stringify({
        bestFor: `${attrs.category} shoppers looking for ${spec1 ?? "balanced core specs"} from ${attrs.brand}`,
        useCases: attrs.specs.slice(0, 3).map((s) => `Optimized for ${s.attribute.toLowerCase()} (${s.value})`),
        whoShouldBuy: [
          `Buyers who prioritize ${spec1 ?? "verified spec reliability"}`,
          `Shoppers comparing ${attrs.brand} options in ${attrs.category}`,
        ],
        whoShouldAvoid: [
          `Buyers needing features outside the listed ${specList} specs`,
          "Anyone who prefers testing in person before comparing online offers",
        ],
      });

    case "FAQ":
      return JSON.stringify({
        faqs: attrs.specs.slice(0, 2).map((s) => ({
          q: `What is the ${s.attribute.toLowerCase()}?`,
          a: `${s.value}.`,
        })),
      });

    case "META_TITLE":
      return `${attrs.brand} ${attrs.title} — Compare Prices`.slice(0, 60);

    case "META_DESCRIPTION":
      return `Compare prices for the ${attrs.title} across top stores. See specs, pros and cons, and today's best deal.`.slice(
        0,
        155
      );

    case "COMPARISON_SUMMARY":
      return `The ${attrs.title} stands out in ${attrs.category} for ${spec1 ?? "its listed specs"}.`;

    default:
      return "";
  }
}
