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
