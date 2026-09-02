// Single source of truth for the site's canonical origin. Set
// NEXT_PUBLIC_SITE_URL in .env for production; falls back to localhost for
// local dev so metadataBase / sitemap / robots always have a valid URL.
// Validated defensively — an invalid value here (empty string, "NA", a
// placeholder someone typed by mistake, etc.) must never crash the build;
// it should just fall back silently instead.
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).toString().replace(/\/$/, "");
  } catch {
    console.warn(`NEXT_PUBLIC_SITE_URL is not a valid URL ("${raw}") — falling back to localhost.`);
    return "http://localhost:3000";
  }
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "DealScout AI";
