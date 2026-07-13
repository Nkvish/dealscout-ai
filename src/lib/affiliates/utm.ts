// Shared UTM + click-tracking helper used by every adapter's buildDeepLink().
// Centralizing this keeps tracking behavior consistent across merchants and
// makes the revenue dashboard's click attribution (Phase 6) reliable.

export type TrackingParams = {
  /** Per-merchant affiliate identifier param (e.g. Amazon 'tag', Flipkart 'affid') */
  affiliateParam: { key: string; value: string };
  /** Optional extra affiliate-specific params (campaign id, click id, etc.) */
  extraParams?: Record<string, string>;
  /** Our own sub-ID for attributing which page/placement drove the click */
  subId?: string;
  subIdKey?: string; // defaults to "utm_content" if not merchant-specific
  utmSource?: string; // defaults to "dealscoutai"
  utmMedium?: string; // defaults to "affiliate"
  utmCampaign?: string; // e.g. "trending-page", "comparison-table"
};

export function appendTracking(rawUrl: string, params: TrackingParams): string {
  const url = new URL(rawUrl);
  url.searchParams.set(params.affiliateParam.key, params.affiliateParam.value);

  for (const [key, value] of Object.entries(params.extraParams ?? {})) {
    url.searchParams.set(key, value);
  }

  url.searchParams.set("utm_source", params.utmSource ?? "dealscoutai");
  url.searchParams.set("utm_medium", params.utmMedium ?? "affiliate");
  if (params.utmCampaign) url.searchParams.set("utm_campaign", params.utmCampaign);
  if (params.subId) url.searchParams.set(params.subIdKey ?? "utm_content", params.subId);

  return url.toString();
}
