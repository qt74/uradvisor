# API and catalog contract

## Chat

`POST /api/chat` accepts `{ language: "en" | "ar", messages: [{ id, role: "user" | "assistant", parts: [{ type: "text", text }] }] }`.
The final message must be from the user. Maximum 40 messages, 8,000 characters per part and 100,000 characters per request.
Returns an AI SDK UI-message SSE response. Without an AI key, it returns a deterministic catalog answer explicitly labeled as a quick guide.
Malformed JSON/schema: 400. Excessive request size: 413. No system-role input is accepted.

## Catalog

Browser import/export: `{ version: 1, entries: [{ plan: Plan, status: "DRAFT" | "ACTIVE" | "RETIRED", tags: string[], notes: string }] }`.
`Plan` includes prices, allowances, roaming, overage, promotion, source URL and network details; see `src/lib/catalog.ts`.
Import limit: 500 entries and 2 MB. IDs must be unique; source links must use HTTPS. Only active entries participate in comparisons.

TanStack server functions in `src/lib/catalog.functions.ts` use generated URLs; call through the exported typed functions rather than hard-coding endpoint hashes.

- `getPublishedCatalog()` reads the shared snapshot or returns null when server credentials are absent.
- `publishCatalog({ data: { version: 1, entries } })` requires authenticated Supabase middleware and the admin role. It replaces the single shared snapshot with active entries and removes internal notes. An empty active catalog cannot be published.

Apply `drizzle/migrations/0001_published_catalog.sql` after the existing backend schema. Direct anonymous/authenticated access to that table is revoked; server service-role access is used only after the publication authorization check.

## Contact and sharing

Typed TanStack functions in `src/lib/contact.functions.ts` accept a UUID requestId, language en/ar and empty website honeypot. Contact requests include name, email and question; comparisons include plain rowsText. The server fixes the recipient to abouzoora@gmail.com and never accepts arbitrary HTML or recipients. Supabase migration 0002 enforces global request limits; Resend provides idempotent submission. `sent: true` means provider acceptance, not inbox delivery. Missing services return an explicit failure with a mailto fallback in the UI.

## Scheduled prices

`POST /api/public/hooks/daily-price-check` requires `Authorization: Bearer <PRICE_CHECK_SECRET>` (or configured Lovable cron authentication). Unauthorized requests return 401. Authorized calls return run status; callers must inspect `ran` and `emailReason`, not just HTTP 200. Firecrawl extracts only allowed official sources and validates identity, billing, price/discount evidence before publishing. Missing or conflicting evidence fails closed. The job uses a database lock and durable alert outbox. See SERVICES.md for required secrets and migration order.
