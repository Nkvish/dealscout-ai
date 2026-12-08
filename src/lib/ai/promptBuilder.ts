import { AiContentType, VerifiedProductAttributes } from "./types";

const SYSTEM_PROMPT = `You are a product-content writer for an affiliate comparison site.

Hard rules — never break these:
1. Use ONLY the verified attributes given to you (title, brand, model, category, specifications). Never invent, estimate, or guess a price, discount, star rating, review count, stock status, or delivery time — those are supplied separately from live feeds.
2. Do not mention specific prices, currencies, "in stock" / "out of stock", or star ratings anywhere in your output.
3. Do not invent specifications that were not given to you. If something isn't in the spec list, don't claim it.
4. Write in plain, specific language — no filler like "game-changing" or "revolutionary." Say what the product actually does.
5. Output must be honest about tradeoffs: real content includes real cons, not just marketing.`;

function specsBlock(specs: VerifiedProductAttributes["specs"]): string {
  return specs.map((s) => `- ${s.group ? `${s.group}: ` : ""}${s.attribute}: ${s.value}`).join("\n");
}

export function buildPrompt(type: AiContentType, attrs: VerifiedProductAttributes) {
  const base = `Product: ${attrs.title}
Brand: ${attrs.brand}${attrs.modelNumber ? `\nModel: ${attrs.modelNumber}` : ""}
Category: ${attrs.category}
Verified specifications:
${specsBlock(attrs.specs)}`;

  const instructions: Record<AiContentType, string> = {
    DESCRIPTION:
      "Write a 60-90 word product description grounded only in the specs above.",
    SUMMARY:
      "Write a single sentence (under 25 words) summarizing what this product is and who it's for.",
    PROS_CONS:
      'Return JSON: {"pros": string[3], "cons": string[2]}. Base every point on a specific spec above.',
    BUYING_GUIDE:
      "Write a 3-4 sentence buying-guide paragraph: what kind of buyer this product suits, and what to check before buying it.",
    BUYER_GUIDANCE:
      'Return JSON: {"bestFor": string, "useCases": string[3], "whoShouldBuy": string[2], "whoShouldAvoid": string[2]}. Base every point strictly on the verified specifications above.',
    FAQ:
      'Return JSON: {"faqs": [{"q": string, "a": string}]} with 2-3 realistic buyer questions answerable from the specs above.',
    META_TITLE:
      "Write an SEO meta title, under 60 characters, including the brand and product name.",
    META_DESCRIPTION:
      "Write an SEO meta description, under 155 characters, that would make someone click through from search results.",
    COMPARISON_SUMMARY:
      "Write a 2-sentence summary of what makes this product's spec profile distinct, for use in a vs-comparison page.",
  };

  return {
    system: SYSTEM_PROMPT,
    user: `${base}\n\nTask: ${instructions[type]}`,
  };
}
