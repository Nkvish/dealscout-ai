import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";
import { ClickEventRecord, SearchQueryRecord } from "./types";

// File-based store used until a database is connected (Phase 8). Same shape
// as the click_events / (implicit) search-query tracking this will move to
// on Postgres — swap readClicks/appendClick for prisma.clickEvent.findMany/
// create and nothing else in this file's callers needs to change.
//
// NOTE: file writes are not concurrency-safe. Fine for local dev / demo
// traffic; do not run this in production without swapping to Postgres.

const DATA_DIR = path.join(process.cwd(), "data");
const CLICKS_FILE = path.join(DATA_DIR, "click-events.local.json");
const SEARCHES_FILE = path.join(DATA_DIR, "search-queries.local.json");

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function readJsonArray<T>(file: string): T[] {
  try {
    return JSON.parse(readFileSync(file, "utf-8"));
  } catch {
    return [];
  }
}

function writeJsonArray<T>(file: string, arr: T[]) {
  ensureDataDir();
  writeFileSync(file, JSON.stringify(arr, null, 2));
}

export function appendClickEvent(event: ClickEventRecord) {
  const events = readJsonArray<ClickEventRecord>(CLICKS_FILE);
  events.push(event);
  writeJsonArray(CLICKS_FILE, events);
}

export function readClickEvents(): ClickEventRecord[] {
  return readJsonArray<ClickEventRecord>(CLICKS_FILE);
}

export function appendSearchQuery(record: SearchQueryRecord) {
  const queries = readJsonArray<SearchQueryRecord>(SEARCHES_FILE);
  queries.push(record);
  writeJsonArray(SEARCHES_FILE, queries);
}

export function readSearchQueries(): SearchQueryRecord[] {
  return readJsonArray<SearchQueryRecord>(SEARCHES_FILE);
}
