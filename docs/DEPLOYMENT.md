# GitHub Actions and Vercel

## Status

The pipeline is prepared locally. Connecting a GitHub repository, configuring a
Vercel project and secrets, and completing the first hosted run are still required.
The existing Sites deployment remains independent until a domain cutover is made.

## Pipeline

Every push and pull request runs type checking, unit tests, lint, the Node build,
dependency audit, route/API smoke checks and the Vercel build. A failed check stops
deployment. Pull requests never receive deployment credentials.

After checks pass, pushes to `master` deploy to production; other branch pushes
deploy previews. Set repository variable `PRODUCTION_BRANCH` if the connected
repository uses a different production branch. Manual runs follow the same branch
rules. Preview URLs appear in the Actions summary and GitHub environment record.

Deployment remains disabled until repository variable `VERCEL_DEPLOY_ENABLED` is
`true`. This permits CI to run before the accounts are connected. The Vercel Git
deployment trigger is disabled in `vercel.json`, so it cannot bypass the CI gate.
The workflow builds again using the selected hosting environment before uploading
the prebuilt Vercel output. The build-only Supabase placeholders in the check job
are never used for deployment. Vercel CLI is pinned to 62.2.0.

## Account setup

1. Connect the intended GitHub repository as `origin`, retaining existing history.
   Push normally; never force-push the Lovable-connected history.
2. Create/link a Vercel project for URAdvisor. Use Node.js 24 and the committed
   `vercel.json` build settings. Keep the current custom domain on Sites until the
   new deployment has been verified.
3. Configure public Supabase values for production and preview in Vercel, using
   `.env.example` for names. Configure server integrations according to
   `SERVICES.md`. Use separate preview service credentials where appropriate;
   leave optional email/scraping integrations unset until ready. Never put
   server credentials in `VITE_` variables. Allow the new app origin in Supabase
   Auth settings before verifying sign-in.
4. Store `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `VERCEL_TOKEN` as GitHub Actions
   secrets. Get the IDs from the linked project's `.vercel/project.json`; keep
   that directory ignored. Create the token in Vercel for the intended account
   scope and store it directly in GitHub, never in source or chat.
5. Set `PRODUCTION_BRANCH` (default `master`) and `VERCEL_DEPLOY_ENABLED=true` as
   repository variables. Create GitHub environments named `production` and
   `preview`; restrict production deployments to the production branch. Require
   the `check` status on pull requests using a branch rule where supported.
6. Push a feature branch, inspect its preview, then merge through a pull request.
   Verify the production deployment and owner login before moving any domain.

The price refresh workflow is separate. Configure `URADVISOR_SITE_URL` and
`PRICE_CHECK_SECRET` only when the destination and server integration are ready;
see `SERVICES.md`. No database migration is automatically applied by deployment.

## Validation and recovery

Locally run `npm run check`, `npm run build:node`, and the existing smoke script
against a running Node server. `npm run build:vercel` produces
`.vercel/output/config.json` and server functions without a Vercel login.

After deployment, run `SMOKE_BASE_URL=https://your-deployment npm run smoke` from
a POSIX shell against the public deployment. Protected previews require access
through Vercel first. Verify service-backed operations separately; mocked unit
tests do not establish real email delivery or scraping.

Roll back code using Vercel's previous known-good production deployment, then
revert the offending Git commit before the next push. Do not automatically undo
database migrations. To pause automatic deployments, set
`VERCEL_DEPLOY_ENABLED=false` in GitHub repository variables.
