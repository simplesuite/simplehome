# Contributing to simpleHome

Use the local setup in the [README](README.md) and run `npm run build` before
opening a pull request. Keep database changes as migrations in
[simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost) so the
same schema can run in Supabase Cloud and Docker Compose.

## Lockfiles

`package-lock.json` is the authoritative lockfile: CI and the self-host image build
([simplesuite-selfhost `build-frontend.sh`](https://github.com/simplesuite/simplesuite-selfhost/blob/master/deploy/scripts/build-frontend.sh))
both run `npm ci`. `pnpm-lock.yaml` and `pnpm-workspace.yaml` are also committed but
nothing in CI or the image build reads them. When you change dependencies, update
`package-lock.json` with npm.

## Cloud deployment (maintainers)

Build with `npm run build` and serve `dist/`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` to select a backend at build time. For confirmation and password reset emails, add your public site URL and its `/reset-password` route to your Supabase Auth redirect allow list. [Supabase redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls)

For the SimpleSuite cloud backend, apply the shared migrations and the [cloud Pro migration](supabase/cloud/20261215000300_simplehome_pro.sql) in timestamp order before deploying the app update. The Pro migration uses the cloud `public.user_entitlements` table with `user_id`, `app_key`, `plan`, and `status` columns. Active and trialing `simplehome` Pro entitlements unlock Pro access. Self-hosted backends use the shared migrations and have full access.

Cloud users can upgrade or manage billing in **Settings → Subscription**. Both Stripe Edge Functions look up the plan in the shared `app_plans` table. Add an active row with `app_key = simplehome`, `plan = pro`, the Stripe Price ID in `stripe_price_id`, and `https://home.simplesuite.dev/settings` in `settings_url`. The billing webhook writes the `simplehome` entitlement, including `current_period_end` and `cancel_at_period_end`.
