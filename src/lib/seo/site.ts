// Single source of truth for the site's canonical origin. Set
// NEXT_PUBLIC_SITE_URL in .env for production; falls back to localhost for
// local dev so metadataBase / sitemap / robots always have a valid URL.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const SITE_NAME = "DealScout AI";
