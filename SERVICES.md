# Live-service setup and verification

## Required access

Resend account, DNS access for uradvisor.com, Firecrawl API key, Supabase service-role access to the existing backend, and a GitHub repository or authenticated scheduler. Store credentials in local ignored environment files and host secrets, never in browser-exposed variables.

## Email

1. Add uradvisor.com in Resend and publish the exact DNS records Resend provides (DKIM and SPF; configure DMARC according to your domain policy). Do not replace existing domain mail records blindly.
2. Wait for Resend to report the sender domain verified. Set `EMAIL_FROM=URAdvisor <alerts@uradvisor.com>` and `RESEND_API_KEY` in the production environment.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; apply migrations 0000, 0001 and 0002 in order using Supabase SQL editor. The rate-limit RPC prevents more than 10 fresh requests per 15 minutes across the app. Public visitors cannot call it directly.
4. Submit the contact form and a comparison. Both send to abouzoora@gmail.com; the contact address is Reply-To. Client input cannot choose an arbitrary recipient or inject HTML.
5. Record the email IDs returned by the server/provider. Check Resend's delivery events and confirm the matching subjects actually appear in Gmail (including Spam). Provider acceptance is not proof of inbox arrival.

No credentials were available at handoff, so real delivery is still unverified. Gmail access or confirmation from the recipient is needed to prove arrival.

## Firecrawl and automatic pricing

1. Configure `FIRECRAWL_API_KEY`, the database credentials above, and a strong random `PRICE_CHECK_SECRET` as server secrets.
2. Apply migration 0002 for atomic job locking and the alert outbox. Existing locally edited catalogs are not overwritten by server refreshes.
3. Send an authenticated POST to `/api/public/hooks/daily-price-check`. The owner dashboard may also trigger the job after admin sign-in.
4. The adapter visits allowlisted operator pages for known plans. It requires exact plan identity, QAR currency, correct billing interval, complete discount terms and verbatim evidence. Missing or ambiguous values reject the run. Other allowances and new plan discovery need review; only known prices/promotions are refreshed.
5. On success, the shared catalog is updated and real detected differences are emailed. A failed email remains in the outbox for retry. No fabricated tariff changes are used to demonstrate a real alert.
6. Push to your GitHub repository, set repository variable `URADVISOR_SITE_URL` to the public origin and secret `PRICE_CHECK_SECRET` to the server value. `.github/workflows/price-check.yml` runs daily at 06:00 UTC (09:00 Qatar) and can run manually. The Sites source repository does not run GitHub Actions. Alternatively use your scheduler to POST with the same bearer token.

A real price change may not occur during verification. A labelled synthetic test can verify transport, but must never be presented as a real operator price change.

## Coverage and language

Official sources: Ooredoo's Supernet page and Country Deep Dives (3 November 2025, page 5, Q2 2025 population figures); Vodafone's Network page with indicative 4G/5G outdoor map. Links are in `src/data/coverage.ts`. Geographic layer data for reproducing both operator maps was not provided; links open the original maps.

Arabic public flow is implemented and browser-tested. Advanced plan management/admin tools still contain English. Published operator names remain unchanged. The provided dataset's promo eligibility must be confirmed at the operator.
