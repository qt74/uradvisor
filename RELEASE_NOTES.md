# Release notes — 1 October 2026

- Redesigned Advisor with a responsive header, logo, clearer form and result tabs.
- Expanded Arabic/RTL support across recommendation, comparison, pricing, coverage and sharing.
- Replaced estimated coverage scoring with official-source guidance and attributed population figures.
- Added owner-only Resend delivery, validation, rate limiting and honest error states with email-draft fallback.
- Added guarded Firecrawl price extraction, a database job lock, retryable alert outbox and daily workflow configuration. Live setup remains required.
- Repaired three Vodafone links and the Hala redirect; protected unauthenticated price-check requests.
- Added integration tests and refreshed production smoke expectations, service setup and verification documentation.

See VERIFICATION.md for tested behavior and remaining limits; SERVICES.md for credentials, database migrations and delivery verification. Original ZIP inputs remain unchanged.

## Combined-session update — 1 October 2026

Integrated included-roaming eligibility, cheaper non-roaming trade-off and no-match handling; corrected RTL switch movement; added chatbot stop/retry/clear. Consolidated conflicting session histories in docs/PROJECT_CONTEXT.md. Added six roaming regression cases (57 total tests). Raw session records are delivered separately and are not deployed.
