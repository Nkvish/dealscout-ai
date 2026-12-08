export const dynamic = "force-dynamic";

import { TREND_SOURCES, readTrendConfig } from "@/lib/trends/sources";
import TrendsAdminClient from "./TrendsAdminClient";

export default async function AdminTrendsPage() {
  const config = await readTrendConfig();
  const sources = TREND_SOURCES.map((s) => ({
    id: s.id,
    label: s.label,
    description: s.description,
    configured: s.isConfigured(),
  }));

  return (
    <div>
      <h2 className="font-display text-xl mb-1">Trending discovery &amp; keywords</h2>
      <p className="text-sm text-[var(--color-slate-soft)] mb-6">
        Configure legal trend signal sources, default country/category/time window, and manually curated keywords.
      </p>
      <TrendsAdminClient initialConfig={config} sources={sources} />
    </div>
  );
}
