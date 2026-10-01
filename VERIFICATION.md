# Verification and handoff — 1 October 2026

## Verified

- `npm run check`: TypeScript, 57 tests, ESLint.
- `npm run build:node`: production Node build succeeds. Windows dependency tracing requires normal filesystem read access.
- Production HTTP checks: /, /pricing, /manage, /coverage, /faq and /auth return 200; unknown routes return 404; malformed chat input returns 400.
- Fixed three Vodafone 404 links and an incorrect Hala redirect. Replacement plan pages, coverage pages and tariff PDFs responded successfully on 1 October.
- Production dependency audit: no high/critical findings; one low-severity esbuild development-server advisory remains.

## Repeatable acceptance steps

1. Node 24: `npm ci`, `npm run check`, `npm run build:node`.
2. PowerShell: `$env:PORT='4173'; $env:HOST='127.0.0.1'; npm start`.
3. Separate terminal: `npm run smoke`. All assertions must pass, including protected price-check rejection.
4. Open /; increase budget by 5 QAR. Input, summary and recommendation must update after 150 ms. Check min/max, direct entry, invalid values and reset.
5. Test data/minutes/SMS sliders with keyboard; toggle roaming and change contract/priority.
6. Open every navigation link, result tab, details drawer and operator source. Filter prices by both operators and prepaid/postpaid.
7. Repeat in Arabic at phone and desktop widths; check RTL, prices, discount duration and shared comparison text.
8. Test catalog create/edit/activate/export/import using disposable records; drafts must not appear in comparisons.
9. Ask the assistant about discounts, duration, post-discount price, comparisons and cancellation. Unknown policy must not be invented.
10. Follow SERVICES.md to verify real email delivery, database publishing and a real provider price change before marking integrations complete.

## QA limits and open items

- Latest interactive browser verification was blocked by a saved browser permission for localhost:4180, even after conversational approval. Earlier Arabic/mobile checks do not replace a final release retest.
- The user's stale localhost:5173 preview had no running server and failed to load client code. The development server was restarted; reload the page.
- Resend, Firecrawl and server database credentials are absent from the live site. No inbox delivery or real price-change alert is confirmed.
- Owner authentication, live database publication and scheduled jobs need configured accounts and migrations 0000–0002. GitHub Actions require a GitHub repository; Sites source storage does not run them.
- Advanced owner/manager screens and some detailed plan data remain English. Safari/Firefox and real-device QA remain manual.
- Bundled tariff data is dated 20 September 2026; link validation does not refresh every price or promotion. Prepaid effective monthly comparisons remain estimates.
- Official coverage links and reported population figures are supplied; there is no verified address-level GIS dataset or comparable Vodafone population percentage.
- No claim of 100% test coverage or zero possible failures is made.

## Deployment / rollback

Build the Cloudflare target with `npm run build` and publish through Sites. Retain the prior saved version for rollback. For Node hosting, use the separate Node build above. Back up the published catalog before service migrations or price refreshes; restore a known catalog snapshot if necessary. Never package .env, service secrets or node_modules with source delivery.

## Combined-history regression additions

All three priorities enforce included roaming; paid passes alone produce no match; minutes-only bundles qualify; the cheaper alternative cost delta is tested. Browser confirmation of these new UI controls remains pending.

