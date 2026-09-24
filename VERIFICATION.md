# Verification and handoff

## Acceptance commands

Requires Node.js 24. Run `npm ci`, then `npm run check`: TypeScript, 38 tests and ESLint must pass.
Run `npm run build:node` and start the production server with `PORT=4173` and `HOST=127.0.0.1`.
Run `npm run smoke`: Advisor, pricing, manager, coverage, FAQ and sign-in return 200; unknown routes return 404; invalid chat requests return 400.
On PowerShell set `$env:PORT='4173'; $env:HOST='127.0.0.1'` before `npm start`.

## Browser checks performed

- Advisor: default recommendation, invalid budget, reset, details drawer and navigation.
- Assistant: catalog fallback responds to the 30 GB prompt with catalog-backed prices.
- Pricing: Vodafone + prepaid filter returns four bundled plans.
- Coverage: GCC region selection updates the pressed state.
- Sharing: copy action displays its success notification. Email drafts are encoded by tested helpers; no email was sent.
- Language/theme: English/Arabic and light/dark toggles work. At phone width, Advisor and manager had no horizontal document overflow.
- Manager: create a tagged draft, search, reload, edit price, activate, and confirm the record appears in pricing. The temporary record was removed and no longer appears in the catalog.
- Manager: empty filter state and mobile layout verified. No console errors observed during these checks.

## Manual release checklist

- [ ] Repeat browser checks in Chrome, Safari and Firefox on actual phone and desktop devices.
- [ ] Create a draft in /manage; verify it is absent from comparisons. Activate it and verify the price appears in /pricing and its source link is correct.
- [ ] Export the catalog; import that backup in a separate test browser; verify all fields survive. Import validation is automated; the browser file chooser round-trip still needs this manual check.
- [ ] Retire/delete a test record; verify it disappears from comparisons; confirm an empty active catalog produces an empty state.
- [ ] Configure Supabase and apply both SQL files; verify unauthenticated/non-admin publishing is rejected and admin publication works.
- [ ] Confirm published records exclude internal notes, drafts and retired records. Open a clean browser to verify publication and test rollback by republishing a backup.
- [ ] Configure and verify connected AI, owner authentication and scheduled jobs in staging if needed.
- [ ] Refresh tariff data from operator sources before public release.

## Known limitations

- No public hosting deployment or live Supabase publication performed. A runnable Node production build is supplied instead.
- Browser edits are origin-specific local storage. Export backups; they do not automatically sync across devices. Shared publication requires an admin account, database credentials and migration.
- Supabase storage adapter is mock-tested. Full live auth/database integration requires staging credentials.
- Connected AI was not called. The clearly labeled catalog guide works without it.
- Email opens a user-reviewed draft. Automatic outbound delivery remains unconfigured.
- Detailed manager/catalog/comparison text is partly English; RTL controls work, but translation is not complete.
- The MCP tools and scheduled price checks retain the bundled catalog. They do not yet consume published overrides.
- Prepaid prices reflect a recharge cycle, which may be 28 days; effective comparisons are estimates, not guaranteed monthly bills.
- Dependency audit: four moderate findings in the full dependency tree; production-only audit reports one low esbuild finding, no high/critical findings. No breaking forced downgrade was applied.
- Coverage percentage was not measured; passing tests are not a coverage guarantee.
