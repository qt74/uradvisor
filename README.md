# URAdvisor

Qatar mobile-plan comparison website built with React 19, TypeScript, TanStack Start, Tailwind CSS and optional Supabase services.

## Run locally

Requires Node.js 24 and npm. The supplied tariff catalog works without AI or server-side database credentials.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open http://127.0.0.1:5173. Keep the terminal running.

## Verify and run a production build

```sh
npm run check
npm run build:node
npm start
```

The Node server uses PORT (default 3000) and HOST. The existing npm run build retains Lovable/Cloudflare target detection. npm is the validated local/CI workflow; package-lock.json is authoritative for it. bun.lock is retained from the original export.

## Features

- Automatic recommendations with budget, data, minutes, SMS, contract, roaming and priority controls.
- Sortable comparison table, three-plan comparison, plan details, tariff links and a schematic roaming-region explorer.
- Pricing catalog, operator/type filters, FAQs, light/dark themes and Arabic controls with RTL layout. Some detailed comparison/catalog copy remains English.
- Catalog-backed plan guide when AI is not configured; existing connected AI path activates with LOVABLE_API_KEY.
- Copy recommendations, or prepare email drafts. The visitor reviews and sends drafts in their own email client. A configured email client is required; no automatic email delivery is claimed.

## Optional services

Copy .env.example to .env.local and configure public Supabase URL/key for owner authentication. Never expose SUPABASE_SERVICE_ROLE_KEY or LOVABLE_API_KEY through VITE_ variables. The Node production process needs server secrets supplied through its environment.

Owner dashboard and scheduled price-check services additionally require Supabase server credentials, the schema/RLS setup and a configured scheduler. These integrations are preserved but not validated against a live account. The existing notify.server.ts delivery adapter remains a stub; automatic delivery is not enabled.

Analytics is off unless VITE_ENABLE_ANALYTICS=true. Before enabling it, disclose the anonymous budget/data buckets sent to Supabase and configure the database policies. Chat input is sent to the local server and, when configured, to the AI provider. Comparison calculations remain in-browser.

## Architecture

- src/data/plans.ts: supplied catalog and source links; refresh against operator tariffs before release.
- src/lib/scoring.ts: pure ranking and horizon-based cost calculations.
- src/lib/plan-guide.ts: deterministic catalog fallback, explicitly labeled in replies.
- src/routes: public pages, server routes and protected owner area.
- src/components: usage form, comparison, map, sharing and assistant.
- src/lib/*.test.ts: scoring, dataset, input validation and email-draft regression tests.

## Release and rollback

Run checks and the target production build, configure secrets on the host, smoke-test all public routes and authentication in staging, and confirm current tariffs. Keep the prior deployment and back up the database before migrations. Roll back application code to the prior build; use backward-compatible migrations rather than automatically reversing database changes.

See VERIFICATION.md for checked flows and remaining integration limits. No public deployment is included in this local handoff.

## Integrated Plan Manager

Open /manage for create/edit/delete, search, operator/status/tag filters, price sorting, internal notes, validated import/export and persistent browser storage. The features from plan-manager.zip are integrated into the existing TanStack site rather than adding a second Next.js server or SQLite database. Full tariff details are preserved. Draft and retired records are excluded from recommendations; an empty active catalog shows an explicit empty state.

Local edits update the Advisor, pricing, coverage and quick guide in this browser. Other tabs on the same origin receive storage updates. Private/incognito storage is temporary; export backups. The manager's detailed editor remains English.

To enable shared publishing, apply drizzle/migrations/0001_published_catalog.sql after the existing backend schema, configure server Supabase credentials, sign in as an administrator at /admin, then use Publish active plans. The server checks the admin role and strips drafts, retired entries and internal notes. Public visitors without local overrides load the published catalog. This remote path is implemented and mock-tested, but requires live staging verification. The existing MCP tools and price-check job still use the bundled source catalog.

Run npm run smoke against the production server on port 4173, or set SMOKE_BASE_URL to its actual origin.
