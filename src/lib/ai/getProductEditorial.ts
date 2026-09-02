import { Product } from "../types";
import { generateContent } from "./generateProductContent";
import { readSampleContent } from "./sampleContentStats";

export type ProductEditorial = {
  summary: string;
  description: string;
  pros: string[];
  cons: string[];
  faqs: { q: string; a: string }[];
};

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Reads pre-generated content from data/ai-content.sample.json (produced by
// `npx tsx scripts/generate-ai-content.ts`) when available. This matters
// because the site is now dynamically rendered per-request (the country
// selector's cookies() call forces that for every page under it), so
// without this cache every page view would re-run content generation —
// cheap in mock mode, but real OpenAI calls per pageview once
// OPENAI_API_KEY is set. Falls back to live generation for any product not
// yet in the batch file (e.g. one just added to mock-data.ts).
export async function getProductEditorial(product: Product): Promise<ProductEditorial> {
  const cached = readSampleContent()[product.slug];
  if (cached && cached.length > 0) {
    const bySlugType = Object.fromEntries(cached.map((c) => [c.type, c.content]));
    return {
      summary: bySlugType.SUMMARY ?? "",
      description: bySlugType.DESCRIPTION ?? "",
      pros: safeParseJson<{ pros?: string[] }>(bySlugType.PROS_CONS ?? "{}", {}).pros ?? [],
      cons: safeParseJson<{ cons?: string[] }>(bySlugType.PROS_CONS ?? "{}", {}).cons ?? [],
      faqs: safeParseJson<{ faqs?: { q: string; a: string }[] }>(bySlugType.FAQ ?? "{}", {}).faqs ?? [],
    };
  }

  return generateLive(product);
}

async function generateLive(product: Product): Promise<ProductEditorial> {
  const verifiedAttrs = {
    title: product.title,
    brand: product.brand,
    modelNumber: product.modelNumber,
    category: product.category,
    specs: product.specs,
  };

  const [summary, description, prosConsRaw, faqRaw] = await Promise.all([
    generateContent("SUMMARY", verifiedAttrs),
    generateContent("DESCRIPTION", verifiedAttrs),
    generateContent("PROS_CONS", verifiedAttrs),
    generateContent("FAQ", verifiedAttrs),
  ]);

  return {
    summary: summary.content,
    description: description.content,
    pros: safeParseJson<{ pros?: string[] }>(prosConsRaw.content, {}).pros ?? [],
    cons: safeParseJson<{ cons?: string[] }>(prosConsRaw.content, {}).cons ?? [],
    faqs: safeParseJson<{ faqs?: { q: string; a: string }[] }>(faqRaw.content, {}).faqs ?? [],
  };
}
