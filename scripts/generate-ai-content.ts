// Batch-runs the AI content engine across every mock product and writes the
// result to data/ai-content.sample.json — a concrete artifact showing what
// the pipeline produces (mock mode here, since no OPENAI_API_KEY in this
// environment; real runs are identical except callOpenAi() answers instead
// of mockGenerate()).
//
// Run with: npx tsx scripts/generate-ai-content.ts

import { mkdirSync, writeFileSync } from "fs";
import path from "path";
import { mockProducts } from "../src/lib/mock-data";
import { generateAllContentForProduct } from "../src/lib/ai/generateProductContent";

async function main() {
  const output: Record<string, unknown> = {};

  for (const product of mockProducts) {
    const verifiedAttrs = {
      title: product.title,
      brand: product.brand,
      modelNumber: product.modelNumber,
      category: product.category,
      specs: product.specs,
    };
    output[product.slug] = await generateAllContentForProduct(verifiedAttrs);
  }

  const outDir = path.join(__dirname, "..", "data");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "ai-content.sample.json");
  writeFileSync(outPath, JSON.stringify(output, null, 2));
  console.log(`Wrote ${Object.keys(output).length} products' AI content to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
