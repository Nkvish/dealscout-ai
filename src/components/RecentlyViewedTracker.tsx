"use client";

import { useEffect } from "react";
import { recordRecentlyViewed } from "@/lib/clientStorage";
import { CountryCode } from "@/lib/countries";

export default function RecentlyViewedTracker({
  slug,
  country,
}: {
  slug: string;
  country: CountryCode;
}) {
  useEffect(() => {
    recordRecentlyViewed(slug);
    fetch("/api/track-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productSlug: slug, country }),
      keepalive: true,
    }).catch(() => {});
  }, [slug, country]);

  return null;
}
