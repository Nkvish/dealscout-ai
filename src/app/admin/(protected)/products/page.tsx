export const dynamic = "force-dynamic";

import Link from "next/link";
import { getAllProducts, lowestOfferFor } from "@/lib/mock-data";
import { contentStats, readSampleContent } from "@/lib/ai/sampleContentStats";

export default function AdminProductsPage() {
  const products = getAllProducts();
  const content = readSampleContent();
  const stats = contentStats();

  return (
    <div>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-xl">Products</h2>
        <p className="text-xs text-[var(--color-slate-soft)]">
          {stats.flaggedItems} flagged · {stats.approvedItems}/{stats.totalItems} approved across all products
        </p>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-paper-dim)] text-left text-[var(--color-slate-soft)]">
            <tr>
              <th className="px-4 py-2 font-medium">Product</th>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Best price</th>
              <th className="px-4 py-2 font-medium">Offers</th>
              <th className="px-4 py-2 font-medium">AI content</th>
              <th className="px-4 py-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const items = content[p.slug] ?? [];
              const flagged = items.filter((i) => i.flaggedForReview).length;
              const best = lowestOfferFor(p);
              return (
                <tr key={p.id} className="border-t border-[var(--color-border)]">
                  <td className="px-4 py-3">
                    <Link href={`/product/${p.slug}`} target="_blank" className="font-medium hover:text-[var(--color-teal)]">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3 font-mono">₹{best.price.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">{p.offers.length}</td>
                  <td className="px-4 py-3">
                    {items.length === 0 ? (
                      <span className="text-[var(--color-slate-soft)]">Not generated</span>
                    ) : flagged > 0 ? (
                      <span className="text-[var(--color-amber)]">{flagged} flagged</span>
                    ) : (
                      <span className="text-[var(--color-signal)]">Clean</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p.slug}/content`}
                      className="text-[var(--color-teal)] hover:underline"
                    >
                      Review content →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
