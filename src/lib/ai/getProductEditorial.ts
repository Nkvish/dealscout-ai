import { Product } from "../types";
import { generateContent } from "./generateProductContent";
import { mockGenerate } from "./mockGenerate";
import { readSampleContent } from "./sampleContentStats";

export type ProductEditorial = {
  summary: string;
  description: string;
  buyingGuide: string;
  pros: string[];
  cons: string[];
  bestFor: string;
  useCases: string[];
  whoShouldBuy: string[];
  whoShouldAvoid: string[];
  faqs: { q: string; a: string }[];
  metaTitle?: string;
  metaDescription?: string;
};

type BuyerGuidanceJson = {
  bestFor?: string;
  useCases?: string[];
  whoShouldBuy?: string[];
  whoShouldAvoid?: string[];
};

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Reads pre-generated content from data/ai-content.sample.json + admin overrides
// in data/ai-content.local.json when available, avoiding per-request LLM calls.
export async function getProductEditorial(product: Product): Promise<ProductEditorial> {
  const verifiedAttrs = {
    title: product.title,
    brand: product.brand,
    modelNumber: product.modelNumber,
    category: product.category,
    specs: product.specs,
  };

  const cachedMap = await readSampleContent();
  const cached = cachedMap[product.slug];
  if (cached && cached.length > 0) {
    const bySlugType = Object.fromEntries(cached.map((c) => [c.type, c.content]));
    const guidanceRaw =
      bySlugType.BUYER_GUIDANCE ?? mockGenerate("BUYER_GUIDANCE", verifiedAttrs);
    const guidance = safeParseJson<BuyerGuidanceJson>(guidanceRaw, {});

    return {
      summary: bySlugType.SUMMARY ?? "",
      description: bySlugType.DESCRIPTION ?? "",
      buyingGuide: bySlugType.BUYING_GUIDE ?? mockGenerate("BUYING_GUIDE", verifiedAttrs),
      pros: safeParseJson<{ pros?: string[] }>(bySlugType.PROS_CONS ?? "{}", {}).pros ?? [],
      cons: safeParseJson<{ cons?: string[] }>(bySlugType.PROS_CONS ?? "{}", {}).cons ?? [],
      bestFor: guidance.bestFor ?? "",
      useCases: guidance.useCases ?? [],
      whoShouldBuy: guidance.whoShouldBuy ?? [],
      whoShouldAvoid: guidance.whoShouldAvoid ?? [],
      faqs: safeParseJson<{ faqs?: { q: string; a: string }[] }>(bySlugType.FAQ ?? "{}", {}).faqs ?? [],
      metaTitle: bySlugType.META_TITLE,
      metaDescription: bySlugType.META_DESCRIPTION,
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

  const [summary, description, buyingGuide, buyerGuidanceRaw, prosConsRaw, faqRaw, metaTitle, metaDescription] =
    await Promise.all([
      generateContent("SUMMARY", verifiedAttrs),
      generateContent("DESCRIPTION", verifiedAttrs),
      generateContent("BUYING_GUIDE", verifiedAttrs),
      generateContent("BUYER_GUIDANCE", verifiedAttrs),
      generateContent("PROS_CONS", verifiedAttrs),
      generateContent("FAQ", verifiedAttrs),
      generateContent("META_TITLE", verifiedAttrs),
      generateContent("META_DESCRIPTION", verifiedAttrs),
    ]);

  const guidance = safeParseJson<BuyerGuidanceJson>(buyerGuidanceRaw.content, {});

  return {
    summary: summary.content,
    description: description.content,
    buyingGuide: buyingGuide.content,
    pros: safeParseJson<{ pros?: string[] }>(prosConsRaw.content, {}).pros ?? [],
    cons: safeParseJson<{ cons?: string[] }>(prosConsRaw.content, {}).cons ?? [],
    bestFor: guidance.bestFor ?? "",
    useCases: guidance.useCases ?? [],
    whoShouldBuy: guidance.whoShouldBuy ?? [],
    whoShouldAvoid: guidance.whoShouldAvoid ?? [],
    faqs: safeParseJson<{ faqs?: { q: string; a: string }[] }>(faqRaw.content, {}).faqs ?? [],
    metaTitle: metaTitle.content,
    metaDescription: metaDescription.content,
  };
}
