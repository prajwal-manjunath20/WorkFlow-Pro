# Production Readiness

This document tracks the minimum production setup for WorkFlow Pro as we harden it for real users.

## 1. Static Hosting

The frontend is a static Vite application and should be deployed to a static host such as Vercel or Netlify.

Current repo support:

- `vercel.json` rewrites all routes to `index.html`
- `netlify.toml` publishes `dist` and rewrites all routes to `index.html`

Deployment basics:

- Build command: `npm run build`
- Output directory: `dist`
- Required frontend environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Never expose a Supabase `service_role` key in any `VITE_*` variable

## 2. Supabase Plan And Sizing

Recommended starting point for production:

- Use a paid Supabase organization, not Free
- Start on `Pro`
- Plan for a compute upgrade above the default paid baseline if load testing shows slow task/project queries
- Enable `Small` compute or higher if you turn on Point-in-Time Recovery (PITR)

Why this is the current recommendation:

- This app loads projects, tasks, comments, activity, users, and notifications into the client after login
- That pattern is fine for a small team, but heavier concurrency will push more work onto the database and network
- The schema now includes indexes for the most common task, comment, activity, and notification lookups

Operational notes:

- `Team` is worth it for stronger team/billing controls, not because the app technically requires it
- If the app starts using Supabase Realtime heavily later, revisit peak connection and message usage separately
- Backups and PITR settings should be chosen per environment, not just per organization

Official references to verify before purchase:

- Supabase pricing: https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase backups and PITR: https://supabase.com/docs/guides/platform/backups
- Supabase compute sizing: https://supabase.com/docs/guides/platform/compute-and-disk

## 3. Environment And Secret Management

Frontend-safe values:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Rules:

- Only browser-safe public values belong in Vite env vars
- Do not store `service_role` in `.env`, Vercel env vars, or Netlify env vars for this frontend
- Keep production, preview, and local environments separate
- Rotate keys in Supabase if a secret is ever exposed to the client

Recommended environment split:

- Local development: `.env`
- Production frontend: hosting provider environment variables
- Server-only automation or admin scripts: separate non-Vite secrets in a backend-only environment

## 4. Backups, Monitoring, And Alerts

Minimum production posture:

- Enable automated backups for every production project
- Use PITR only on environments where the recovery window matters and compute sizing supports it
- Review Supabase logs and project reports regularly
- Set alerting in your hosting provider and Supabase-adjacent tooling for failed deploys, auth spikes, and API failures

Suggested checks:

- Restore rehearsal at least once before launch and then on a regular schedule
- Watch database growth, slow queries, and auth error spikes after release
- Track frontend build failures and broken preview deployments in GitHub Actions or the hosting dashboard

Recommended alerts:

- Deployment failed
- Build or test workflow failed on `main`
- Sudden increase in auth failures
- Sustained API or database error rate increase
- Disk or compute saturation

Official references:

- Supabase backup and restore: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
- Supabase compute and disk: https://supabase.com/docs/guides/platform/compute-and-disk

## 5. CI/CD And Migrations

Current repo support:

- `.github/workflows/ci.yml` runs install, build, and tests on pushes and pull requests
- `.github/workflows/supabase-db.yml` pushes Supabase migrations from GitHub Actions
- `supabase/migrations/20260411193000_initial_schema.sql` bootstraps the existing schema into a migration flow

Required GitHub secrets:

- `SUPABASE_DB_URL`

Recommended release flow:

1. Open a pull request.
2. Let CI build and test the frontend.
3. Merge to `main` only after CI passes.
4. Let the migration workflow apply pending SQL from `supabase/migrations`.
5. Let Vercel or Netlify deploy the frontend from the same branch.
