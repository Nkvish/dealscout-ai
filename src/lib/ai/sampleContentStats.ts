import { readFileSync } from "fs";
import path from "path";
import { GeneratedContent } from "./types";

// Reads the batch output from scripts/generate-ai-content.ts so the admin
// dashboard has real numbers to show without re-running generation on every
// page load. Once a database is connected this reads from the AiContent
// table instead — same shape, same consumer code.
export function readSampleContent(): Record<string, GeneratedContent[]> {
  try {
    const filePath = path.join(process.cwd(), "data", "ai-content.sample.json");
    const raw = readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function contentStats() {
  const data = readSampleContent();
  const products = Object.keys(data);
  const allItems = products.flatMap((slug) => data[slug]);
  return {
    productsWithContent: products.length,
    totalItems: allItems.length,
    flaggedItems: allItems.filter((i) => i.flaggedForReview).length,
    approvedItems: allItems.filter((i) => i.isApproved).length,
  };
}
