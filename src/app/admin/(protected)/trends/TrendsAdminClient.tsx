"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_CATEGORIES } from "@/lib/categories";
import { COUNTRIES, CountryCode } from "@/lib/countries";
import { TrendConfig, TrendPeriod, TrendSourceId } from "@/lib/trends/sources";

export default function TrendsAdminClient({
  initialConfig,
  sources,
}: {
  initialConfig: TrendConfig;
  sources: { id: TrendSourceId; label: string; description: string; configured: boolean }[];
}) {
  const router = useRouter();
  const [config, setConfig] = useState<TrendConfig>(initialConfig);
  const [keyword, setKeyword] = useState("");
  const [categorySlug, setCategorySlug] = useState(ALL_CATEGORIES[0].slug);
  const [country, setCountry] = useState<CountryCode>("IN");
  const [boostScore, setBoostScore] = useState("10");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function toggleSource(id: TrendSourceId) {
    setConfig((prev) => ({
      ...prev,
      enabledSources: prev.enabledSources.includes(id)
        ? prev.enabledSources.filter((s) => s !== id)
        : [...prev.enabledSources, id],
    }));
  }

  async function saveConfig() {
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/admin/trends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save-config",
        defaultCountry: config.defaultCountry,
        defaultCategory: config.defaultCategory,
        defaultPeriod: config.defaultPeriod,
        enabledSources: config.enabledSources,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setNotice("Trend engine settings saved.");
      router.refresh();
    }
  }

  async function addKeyword(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) return;
    const res = await fetch("/api/admin/trends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add-keyword",
        keyword,
        categorySlug,
        country,
        boostScore: Number(boostScore),
      }),
    });
    const data = await res.json();
    if (res.ok && data.config) {
      setConfig(data.config);
      setKeyword("");
      setNotice("Manual trend keyword added.");
    }
  }

  async function removeKeyword(id: string) {
    const res = await fetch("/api/admin/trends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove-keyword", id }),
    });
    const data = await res.json();
    if (res.ok && data.config) {
      setConfig(data.config);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg">Trend discovery configuration</h3>
          <button
            type="button"
            onClick={saveConfig}
            disabled={saving}
            className="text-xs bg-[var(--color-teal)] hover:bg-[var(--color-teal-hover)] text-white px-4 py-2 rounded-md font-medium"
          >
            {saving ? "Saving…" : "Save configuration"}
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Default country</label>
            <select
              value={config.defaultCountry}
              onChange={(e) =>
                setConfig((p) => ({ ...p, defaultCountry: e.target.value as CountryCode }))
              }
              className="w-full rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              {Object.values(COUNTRIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Default category</label>
            <select
              value={config.defaultCategory}
              onChange={(e) => setConfig((p) => ({ ...p, defaultCategory: e.target.value }))}
              className="w-full rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              <option value="all">All categories</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[var(--color-slate-soft)] mb-1">Default time period</label>
            <select
              value={config.defaultPeriod}
              onChange={(e) =>
                setConfig((p) => ({ ...p, defaultPeriod: e.target.value as TrendPeriod }))
              }
              className="w-full rounded border border-[var(--color-border)] px-3 py-2 bg-white"
            >
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--color-slate-soft)] mb-2">
            Legal trend signal sources
          </p>
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            {sources.map((src) => (
              <label
                key={src.id}
                className="flex items-start gap-2.5 rounded border border-[var(--color-border)] p-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={config.enabledSources.includes(src.id)}
                  onChange={() => toggleSource(src.id)}
                  className="mt-0.5 accent-[var(--color-teal)]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{src.label}</span>
                    <span className={src.configured ? "text-[var(--color-signal)]" : "text-[var(--color-amber)]"}>
                      {src.configured ? "Live" : "Mock"}
                    </span>
                  </div>
                  <p className="text-[var(--color-slate-soft)] mt-0.5">{src.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
        {notice && <p className="text-xs text-[var(--color-signal)]">{notice}</p>}
      </div>

      {/* Manual keywords */}
      <div className="rounded-lg border border-[var(--color-border)] bg-white p-5 space-y-4">
        <h3 className="font-display text-lg">Manually configured trend keywords</h3>
        <form onSubmit={addKeyword} className="grid sm:grid-cols-5 gap-2 text-xs">
          <input
            type="text"
            required
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Keyword (e.g. air purifier)"
            className="sm:col-span-2 rounded border border-[var(--color-border)] px-3 py-2"
          />
          <select
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="rounded border border-[var(--color-border)] px-2 py-2 bg-white"
          >
            {ALL_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value as CountryCode)}
            className="rounded border border-[var(--color-border)] px-2 py-2 bg-white"
          >
            {Object.keys(COUNTRIES).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={30}
              value={boostScore}
              onChange={(e) => setBoostScore(e.target.value)}
              aria-label="Score boost"
              className="w-16 rounded border border-[var(--color-border)] px-2 py-2 font-mono"
            />
            <button type="submit" className="flex-1 rounded bg-[var(--color-ink)] text-white px-3 py-2 font-medium">
              Add
            </button>
          </div>
        </form>

        <ul className="divide-y divide-[var(--color-border)] text-xs">
          {config.manualKeywords.map((kw) => (
            <li key={kw.id} className="py-2.5 flex items-center justify-between gap-2">
              <span>
                <strong className="text-sm">{kw.keyword}</strong>{" "}
                <span className="text-[var(--color-slate-soft)]">
                  · {kw.categorySlug} · {kw.country} · +{kw.boostScore} boost
                </span>
              </span>
              <button
                type="button"
                onClick={() => removeKeyword(kw.id)}
                className="text-rose-600 hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
