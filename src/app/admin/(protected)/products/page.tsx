export const dynamic = "force-dynamic";

import { getManagedProducts } from "@/lib/admin/catalogStore";
import { lowestOfferFor } from "@/lib/mock-data";
import { contentStats, readSampleContent } from "@/lib/ai/sampleContentStats";
import AdminProductsClient from "./AdminProductsClient";

export default async function AdminProductsPage() {
  const [products, content, stats] = await Promise.all([
    getManagedProducts(true),
    readSampleContent(),
    contentStats(),
  ]);

  const rows = products.map((p) => {
    const items = content[p.slug] ?? [];
    return {
      product: p,
      bestPrice: lowestOfferFor(p).price,
      flagged: items.filter((i) => i.flaggedForReview).length,
      approved: items.filter((i) => i.isApproved).length,
      totalContent: items.length,
    };
  });

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 className="font-display text-xl">Products ({products.length})</h2>
        <p className="text-xs text-[var(--color-slate-soft)]">
          {stats.flaggedItems} flagged · {stats.approvedItems}/{stats.totalItems} AI items approved
        </p>
      </div>

      <AdminProductsClient rows={rows} />
    </div>
  );
}
