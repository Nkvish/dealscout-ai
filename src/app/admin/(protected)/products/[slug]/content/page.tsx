import { notFound } from "next/navigation";
import { getManagedProducts } from "@/lib/admin/catalogStore";
import { readSampleContent } from "@/lib/ai/sampleContentStats";
import ContentReviewClient from "./ContentReviewClient";

export const dynamic = "force-dynamic";

export default async function ProductContentReviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [allManaged, sampleMap] = await Promise.all([
    getManagedProducts(true),
    readSampleContent(),
  ]);
  const product = allManaged.find((p) => p.slug === slug);
  if (!product) return notFound();

  const initialItems = sampleMap[slug] ?? [];

  return (
    <div>
      <h2 className="font-display text-xl mb-1">{product.title} — AI content review</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        Brand: {product.brand} · Category: {product.category}
      </p>
      <ContentReviewClient slug={slug} initialItems={initialItems} />
    </div>
  );
}
