# URAdvisor

Qatar mobile-plan Advisor and catalog manager. React 19, TypeScript, TanStack Start, Vite, Tailwind CSS; optional Supabase, Resend and Firecrawl integrations.

## Quick start

Use Node.js 24 and npm 11:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open http://127.0.0.1:5173. Bundled comparison, Arabic/English, plan editing, and the catalog chatbot work without service credentials. Public Supabase settings are needed for owner login. Copy `.env.example` to `.env.local` for your own account settings. Credentials are intentionally excluded from the source ZIP.

## Checks and production

```sh
npm run check
npm run build:node
npm start
```

`PORT` defaults to 3000. `npm run build` produces Cloudflare Workers output plus the Sites `dist/server/index.js` and `dist/client` layout. `npm run build:node` produces `.output/server/index.mjs` for a Node host. Build one target at a time. `npm run smoke` checks an active server on port 4173; set `SMOKE_BASE_URL` to override.

## Features

- Redesigned responsive landing page, logo, navigation and focused comparison tabs.
- Budget/data sliders, roaming preferences, price calculations, plan details, operator filters and comparisons.
- Arabic/English public Advisor, pricing, coverage and shared-email content; RTL layout and Arabic typography.
- Official Ooredoo population coverage figures and operator coverage-map links; unverified coverage scores are excluded from ranking.
- `/manage`: create/edit/delete plans, tags, status, search, import/export and local persistence. The advanced owner editor remains English.
- Catalog-backed chatbot with discount amounts/duration, during/after prices and explicit policy limitations; optional AI gateway.
- Server email submissions to abouzoora@gmail.com using Resend, with plain-text and escaped RTL HTML, retry keys and a shared rate limit. Without configuration, the UI clearly reports failure and offers an email-app draft.
- Firecrawl price adapter validates matching names, currency, billing period and quoted evidence; incomplete source extraction leaves the catalog unchanged. Known prices/promotions update the shared catalog; failed alert delivery remains pending in a database outbox.

## Services and known limits

Read [SERVICES.md](SERVICES.md) before enabling email or automatic prices. Resend/Firecrawl/server database credentials and domain DNS access were not available during this handoff. No real email delivery, live scrape, real price-change alert or uradvisor.com DNS verification is claimed. Automated integration tests use mocks.

The supplied catalog is dated 20 September 2026. Operator plan names stay as published. Roaming lists are allowance regions, not geographic signal predictions. Public operator data has different dates and methods; it cannot prove reception at a user's address. See `src/data/coverage.ts` for sources.

Local catalog edits override the shared catalog in that browser until restored. Owner publishing requires Supabase admin authorization. Do not mistake local edits for a public update. Existing MCP tools continue to use the bundled catalog.

## Files

- `src/routes`: pages, chat endpoint and protected price-check hook.
- `src/components`: UI, logo navigation, usage controls and bilingual comparisons.
- `src/data`: bundled plans and official coverage references.
- `src/lib`: scoring, localization, chatbot, email, price ingestion and unit tests.
- `drizzle/migrations`: Supabase PostgreSQL schema, RLS and delivery/job locks.
- `.github/workflows`: CI and daily price-check workflow (requires a GitHub remote and configured secrets).
- `public`: static assets including the SVG logo.

See [VERIFICATION.md](VERIFICATION.md), [API.md](API.md) and [RELEASE_NOTES.md](RELEASE_NOTES.md).

## Deployment and rollback

GitHub Actions and Vercel CI/CD setup is documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
It runs the checks before preview or production deployment and requires account
configuration before activation. `npm run build:vercel` builds the Vercel target.

The existing public deployment is managed by Sites; `.openai/hosting.json` identifies its project. A different owner should register their own hosting project instead of using that identity. Supply server secrets through the host's secret settings. Keep the previous deployment and a database backup; roll back code to the previous saved version rather than reversing database migrations automatically.
