import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/mock-data";
import ContentReviewClient from "./ContentReviewClient";

export default async function AdminContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return notFound();

  return (
    <div>
      <h2 className="font-display text-xl mb-1">{product.title}</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        AI-generated editorial content — approve or edit before it goes live.
      </p>
      <ContentReviewClient slug={product.slug} />
    </div>
  );
}
