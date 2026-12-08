import { AiContentType, GeneratedContent, VerifiedProductAttributes } from "./types";
import { buildPrompt } from "./promptBuilder";
import { callOpenAi, isOpenAiConfigured } from "./openaiClient";
import { mockGenerate } from "./mockGenerate";
import { checkForHallucinationRisk } from "./guardrails";

export async function generateContent(
  type: AiContentType,
  attrs: VerifiedProductAttributes
): Promise<GeneratedContent> {
  const { system, user } = buildPrompt(type, attrs);

  const content = isOpenAiConfigured()
    ? await callOpenAi(system, user)
    : mockGenerate(type, attrs);

  const { flagged, reasons } = checkForHallucinationRisk(content, attrs);

  return {
    type,
    content,
    generatedAt: new Date().toISOString(),
    isApproved: false, // admin panel (Phase 5) must approve before it goes live
    flaggedForReview: flagged,
    flagReasons: reasons,
  };
}

const ALL_TYPES: AiContentType[] = [
  "DESCRIPTION",
  "SUMMARY",
  "PROS_CONS",
  "BUYING_GUIDE",
  "BUYER_GUIDANCE",
  "FAQ",
  "META_TITLE",
  "META_DESCRIPTION",
];

export async function generateAllContentForProduct(
  attrs: VerifiedProductAttributes
): Promise<GeneratedContent[]> {
  return Promise.all(ALL_TYPES.map((type) => generateContent(type, attrs)));
}
