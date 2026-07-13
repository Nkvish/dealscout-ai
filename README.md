# DealScout AI

AI-assisted affiliate product-discovery and price-comparison platform.
Compares offers across Amazon, Flipkart, eBay, and other approved affiliate
programs using official APIs/feeds only — no scraping of prohibited sources.

## Status: Phase 8 of 8 — Auth, Background Jobs, Docker, Deploy (complete)

This checkpoint includes:
- Next.js 16 (App Router) + TypeScript + Tailwind v4 scaffold
- Prisma schema covering the full DB design (products, offers, affiliate
  tracking, price history, trends, AI content, comparisons, admin/audit)
- Mock data layer (`src/lib/mock-data.ts`) standing in for real feeds
- Homepage (hero, trending grid, categories) and product detail page
  (comparison table, specs, pros/cons, FAQ, JSON-LD Product schema,
  affiliate disclosure)
- Modular affiliate adapter interface (`src/lib/affiliates/`) with Amazon
  and Flipkart stubs — each adapter auto-falls-back to mock mode when its
  env vars are unset, so the frontend never has to know which mode it's in

**Phase 2** added the remaining core pages: category (with sort/filter),
search, trending, multi-product compare (`/compare?ids=a,b,c`), a client-side
wishlist, and the six compliance pages linked from the footer.

**Phase 3** adds the AI content engine (`src/lib/ai/`):
- `promptBuilder.ts` — builds prompts from a `VerifiedProductAttributes` type
  that structurally excludes price/rating/stock, so those fields can't leak
  into AI output even by mistake
- `openaiClient.ts` — calls OpenAI chat completions when `OPENAI_API_KEY` is set
- `mockGenerate.ts` — deterministic, spec-only fallback used when it isn't,
  so the pipeline is fully testable offline
- `guardrails.ts` — scans every generation for price/rating/stock mentions
  and untraceable numbers, flagging (not blocking) for human review
- `generateProductContent.ts` — orchestrates the above; every result comes
  back `isApproved: false` until an editor approves it in the admin panel
- `POST /api/admin/ai-content` — trigger generation for a product (no auth
  yet — Phase 5 adds that)
- `scripts/generate-ai-content.ts` — batch-runs the engine across the mock
  catalog; sample output committed at `data/ai-content.sample.json`

**Phase 4** completes the affiliate adapter layer (`src/lib/affiliates/`):
- `utm.ts` — shared tracking helper every adapter uses, so UTM params,
  sub-IDs, and merchant-specific click IDs are applied consistently across
  all five networks (this is what feeds the click-attribution data in the
  Phase 6 revenue dashboard)
- New adapters: `ebay.ts`, `walmart.ts`, `aliexpress.ts`, joining the
  existing `amazon.ts` and `flipkart.ts` — all five follow the identical
  `AffiliateAdapter` interface and mock-mode fallback pattern
- `index.ts` registry now exposes `configuredAdapters()` for the admin
  panel's "API failures / active programs" view (Phase 5)
- Verified: ran `buildDeepLink()` against a sample URL for all 5 merchants
  in mock mode — each produced correctly tracked output (merchant param +
  utm_source/medium/campaign + sub-ID), confirming the shared helper works
  identically across different param-naming conventions (`tag` vs `affid`
  vs `campid` vs `affp1` vs `aff_trace_key`)

**Phase 5** adds the admin panel at `/admin` (no auth yet — flagged clearly
in the UI, real auth lands in Phase 8):
- **Dashboard** (`/admin`) — live counts pulled from mock data + the AI
  content sample file: product count, affiliate programs live vs. mock,
  content flagged for review, content approved
- **Products** (`/admin/products`) — table of all products with AI-content
  status at a glance, linking to per-product review
- **Content review** (`/admin/products/[slug]/content`) — calls the real
  `/api/admin/ai-content` route client-side, shows guardrail flags inline,
  lets an editor edit the text and toggle approval (UI-only state until a
  database is connected in Phase 8 — labeled as such in the UI itself)
- **Affiliate programs** (`/admin/affiliate-programs`) — live/mock status
  per merchant (reads real `isConfigured()` from each adapter) plus the
  required env var names, and a placeholder for the broken-link monitor
  that ships with Phase 8's background jobs
- **Analytics** (`/admin/analytics`) — layout preview for the Phase 6
  revenue dashboard, explicitly labeled as sample data, not live numbers

Verified at runtime (not just build): started the production server and hit
`POST /api/admin/ai-content` — got back real generated content with correct
guardrail output, confirming the admin UI's calls actually work end to end.

**Phase 6** wires up real click tracking and replaces the sample-data
analytics page with live numbers:
- `POST /api/track-click` — records a click event (product, merchant,
  price, category) via `navigator.sendBeacon` fired from the new
  `DealButton` client component, which replaced the raw affiliate `<a>` on
  the product page
- `src/lib/tracking/store.ts` — file-based store (`data/*.local.json`) used
  until Phase 8 connects Postgres; same function signatures so swapping in
  `prisma.clickEvent.create/findMany` later touches nothing else
- `src/lib/tracking/commissionRates.ts` — per-merchant estimated commission
  %, used to compute est. revenue (the spec's "Set commission estimates")
- `/admin/analytics` now shows real totals: clicks, est. revenue by store,
  top products, top categories, top search keywords (search queries are
  logged from `/search` too) — falls back to an honest "no clicks yet"
  state rather than showing fake numbers
- **Bug caught and fixed while testing this phase**: Next.js 16 made
  `params`/`searchParams` async (`Promise`-wrapped). Several Phase 2 pages
  (search, category sort/filter, compare) were destructuring them
  synchronously, which silently no-op'd — search always returned empty
  results, category sort/filter never applied. Caught this by running the
  production server and curling real requests rather than trusting the
  build output alone; all affected pages (`search`, `category/[slug]`,
  `compare`, `product/[slug]`, `admin/products/[slug]/content`) now
  correctly `await` params/searchParams. Verified fixed via live curl tests
  after the fix.

**Phase 7** adds the SEO layer:
- `sitemap.xml` and `robots.txt` via Next.js file conventions
  (`app/sitemap.ts`, `app/robots.ts`) — auto-includes every product and
  category, blocks `/admin` and `/api`
- `metadataBase` + canonical URLs + Open Graph/Twitter tags on every page
  (homepage, product, category, and the new SEO compare route)
- `Breadcrumbs` component — renders both the visible trail and
  `BreadcrumbList` JSON-LD, used on product and category pages
- `ItemList` JSON-LD on category pages, `WebSite`+`SearchAction` JSON-LD on
  the homepage (the schema that can surface a sitelinks searchbox)
- **SEO-friendly compare URLs**: `/compare/[slugs]` (e.g.
  `/compare/aurawave-pro-earbuds-vs-nimbus-air-13-laptop`), matching the
  spec's `/compare/iphone-16-vs-samsung-s25/` pattern — statically
  generated for every product pair in the catalog, with the original
  `/compare?ids=a,b` picker kept as the quick-pick entry point
- "Related products" section on product pages and a "Popular comparisons"
  section on the homepage, both for internal linking
- Verified at runtime: `robots.txt` correctly disallows `/admin`/`/api`,
  `sitemap.xml` lists real URLs, the SEO compare route renders the right
  product pair, and BreadcrumbList + Product JSON-LD both appear in the
  actual page HTML

Set `NEXT_PUBLIC_SITE_URL` in `.env` before deploying — sitemap/robots/
canonical/OG URLs all fall back to `localhost:3000` otherwise.

**Phase 8** (final) adds auth, background jobs, Docker, and deploy docs.

### Admin auth
- Lightweight signed-cookie session (`src/lib/auth/`, using `jose` +
  `bcryptjs`) rather than pulling in NextAuth/Clerk for a single admin role
  — the `User`/`Role` model in `prisma/schema.prisma` is ready if
  multi-user auth is needed later.
- `src/proxy.ts` (Next.js 16's replacement for `middleware.ts`) gates every
  `/admin/*` route except `/admin/login`.
- Setup: `npx tsx scripts/hash-password.ts "your-password"`, then set
  `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` / `SESSION_SECRET` in `.env`.
  **Escape every `$` in the hash as `\$`** — see the comment in
  `.env.example`; this was found by testing the real login flow, not just
  building, and would otherwise silently break login.
- Verified end-to-end: started the real server, confirmed unauthenticated
  `/admin` redirects to login, wrong password is rejected, correct
  password grants a working session cookie, and logout revokes it.

### Background jobs
- `src/lib/jobs/queue.ts` — BullMQ queues (`price-refresh`, `trend-refresh`,
  `broken-link-check`) with cron-style repeat schedules.
- `scripts/workers/*.ts` — one worker per queue, run as standalone
  processes (not inside the Next.js server).
- Verified end-to-end: installed Redis, started `priceRefreshWorker.ts`,
  enqueued a real job, and confirmed the worker picked it up, iterated all
  5 affiliate adapters, correctly identified they're in mock mode, and
  completed — the actual DB-write logic is a `TODO` in each worker until
  Phase 8's Postgres connection is live (see below).

### Docker
- `Dockerfile` — multi-stage build using Next's `output: "standalone"`
  (enabled in `next.config.ts`); verified the standalone build output is
  produced correctly by a real `npm run build`.
- `docker-compose.yml` — app + 3 workers + Postgres + Redis, all wired to
  the same `.env`. **Not build-tested in this environment** (no Docker
  daemon available here) — YAML syntax was validated, and the Dockerfile
  follows the standard Next.js standalone-output pattern, but run
  `docker compose build` yourself before relying on it.

### Connecting real Postgres (the one piece left as documentation)
`npx prisma generate` needs network access to Prisma's binary CDN, which
this sandbox doesn't have — so the Prisma client couldn't be generated or
type-checked here, and I didn't want to ship Prisma-importing code that
was never actually verified to compile. Once you have `DATABASE_URL`
pointing at a real Postgres and can run `npx prisma generate` locally:

1. `npx prisma migrate dev --name init` to create the tables from
   `prisma/schema.prisma`.
2. Swap `src/lib/tracking/store.ts`'s `appendClickEvent`/`readClickEvents`
   (and the search-query equivalents) for `prisma.clickEvent.create`/
   `findMany` — same function signatures, so nothing else in the codebase
   changes.
3. Do the same for `src/lib/ai/sampleContentStats.ts` → `prisma.aiContent`,
   and for the admin content-approval UI's local state → a server action
   that writes `isApproved`/edited `content` back to `AiContent`.
4. Fill in each worker's `TODO` (marked in `scripts/workers/*.ts`) to read/
   write through Prisma instead of logging.

### Deploying
- **Frontend**: Vercel (zero-config for Next.js) — set every var from
  `.env.example` in the project settings, plus `NEXT_PUBLIC_SITE_URL` to
  your real domain.
- **Workers + Postgres + Redis**: Railway, Render, or Fly.io all run
  `docker-compose.yml`-style multi-service setups; alternatively use
  managed Postgres (Neon/Supabase) and managed Redis (Upstash) with the
  workers as separate Railway/Render services running
  `npx tsx scripts/workers/<name>.ts`.
- Run `scheduleRecurringJobs()` from `src/lib/jobs/queue.ts` once after
  first deploy (e.g. via a one-off release command) to register the cron
  schedules — it's idempotent, safe to re-run.

---

This completes all 8 phases from the original spec. The project runs fully
on mock data today (`npm install && npm run dev`, no env vars required) and
every integration point — affiliate adapters, AI content, click tracking,
auth — has a clearly marked, structurally-identical path to the real,
credentialed version.

## Local setup

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL at minimum
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

The site runs fully on mock data with no env vars set — useful for frontend
work before affiliate API approvals come through. Once `AMAZON_ACCESS_KEY`
etc. are set, adapters in `src/lib/affiliates/` switch out of mock mode
(implementation of the actual PA-API/Flipkart calls is a Phase 4 task, see
the `TODO` comments in those files).

## Project structure

```
prisma/schema.prisma        Full DB schema (24 models incl. click_events, price_history, ai_content)
src/lib/mock-data.ts        Mock products/offers used until real feeds are wired in
src/lib/affiliates/         Adapter interface + per-merchant implementations
src/components/             ProductCard, PricePulse (price-history sparkline), header/footer
src/app/page.tsx            Homepage
src/app/product/[slug]/     Product detail + comparison page
```

## Compliance notes baked into this scaffold

- Every "View deal" link uses `rel="nofollow sponsored noopener"`
- Affiliate disclosure is rendered in the footer on every page
- Comparison tables always show "prices may change, confirm on seller site"
- AI-generated fields are explicitly labeled and are never used for price,
  availability, or rating data — those come only from adapter feeds
