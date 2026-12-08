"use client";

import { useSyncExternalStore } from "react";

export const WISHLIST_KEY = "dealscout:wishlist";
export const COMPARE_KEY = "dealscout:compare";
export const RECENT_KEY = "dealscout:recently-viewed";
export const THEME_KEY = "dealscout:theme";
export const COOKIE_CONSENT_KEY = "dealscout:cookie-consent";

const EVENT_NAME = "dealscout-local-store";
const EMPTY_ARRAY: string[] = [];
const snapshotCache = new Map<string, { raw: string | null; parsed: string[] }>();

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT_NAME, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT_NAME, callback);
  };
}

function readSlugList(key: string): string[] {
  if (typeof window === "undefined") return EMPTY_ARRAY;
  try {
    const raw = localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) return cached.parsed;
    const parsed = raw ? (JSON.parse(raw) as string[]) : EMPTY_ARRAY;
    const normalized = Array.isArray(parsed) ? parsed : EMPTY_ARRAY;
    snapshotCache.set(key, { raw, parsed: normalized });
    return normalized;
  } catch {
    return EMPTY_ARRAY;
  }
}

function writeSlugList(key: string, slugs: string[]) {
  try {
    const serialized = JSON.stringify(slugs);
    localStorage.setItem(key, serialized);
    snapshotCache.set(key, { raw: serialized, parsed: slugs });
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore quota errors
  }
}

export function useSlugList(key: string): string[] {
  return useSyncExternalStore(
    subscribe,
    () => readSlugList(key),
    () => EMPTY_ARRAY
  );
}

export function toggleWishlistSlug(slug: string): boolean {
  const current = readSlugList(WISHLIST_KEY);
  const exists = current.includes(slug);
  const next = exists ? current.filter((s) => s !== slug) : [slug, ...current];
  writeSlugList(WISHLIST_KEY, next);
  return !exists;
}

export function toggleCompareSlug(slug: string): { added: boolean; limitReached: boolean } {
  const current = readSlugList(COMPARE_KEY);
  if (current.includes(slug)) {
    writeSlugList(COMPARE_KEY, current.filter((s) => s !== slug));
    return { added: false, limitReached: false };
  }
  if (current.length >= 4) {
    return { added: false, limitReached: true };
  }
  writeSlugList(COMPARE_KEY, [...current, slug]);
  return { added: true, limitReached: false };
}

export function clearCompareSlugs() {
  writeSlugList(COMPARE_KEY, []);
}

export function recordRecentlyViewed(slug: string) {
  if (typeof window === "undefined") return;
  const current = readSlugList(RECENT_KEY).filter((s) => s !== slug);
  writeSlugList(RECENT_KEY, [slug, ...current].slice(0, 8));
}

export function useStoredValue(key: string, serverFallback: string): string {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? serverFallback;
      } catch {
        return serverFallback;
      }
    },
    () => serverFallback
  );
}

export function setStoredValue(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore
  }
}
