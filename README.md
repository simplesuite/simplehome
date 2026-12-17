<p align="center">
  <img src="public/simplehome.svg" alt="simpleHome logo" width="250" height="250" />
</p>

<h1 align="center">simpleHome</h1>

<p align="center">
  An open-source app for home maintenance, small projects, and the things you take care of around the house.
</p>

<p align="center">
  <a href="https://github.com/simplesuite/simplehome/blob/master/LICENSE"><img src="https://img.shields.io/github/license/simplesuite/simplehome" alt="License" /></a>
  <a href="https://github.com/simplesuite/simplehome/stargazers"><img src="https://img.shields.io/github/stars/simplesuite/simplehome" alt="Stars" /></a>
  <a href="https://github.com/simplesuite/simplehome/issues"><img src="https://img.shields.io/github/issues/simplesuite/simplehome" alt="Issues" /></a>
  <a href="https://supabase.com"><img src="https://supabase.com/badge-made-with-supabase.svg" alt="Made with Supabase" /></a>
</p>

---

## What is simpleHome?

simpleHome gives your household one place to remember what was done, what it cost, and what needs attention next. Look up the paint you used on the garage trim, check the furnace filter size from the store, or see what you spent on last year's landscaping.

Use your existing SimpleSuite account, install it as a progressive web app (PWA), or self-host it with the rest of the suite.

## Features

- **Work history.** Log repairs, maintenance, and one-off jobs. Backdate work, add notes, and link entries to an area, asset, or project.
- **Maintenance reminders.** Schedule one-time, annual, or completion-based repeats. Complete a reminder to log the work, delay it to a date you choose, or dismiss that occurrence. Reminders appear in the app.
- **Assets.** Keep model numbers, installation dates, manual links, custom specifications, and service history together.
- **Small projects.** Track checklists, status, estimates, and actual spending from linked work entries. Work entries stay in History when a project is deleted.
- **Costs and exports.** Enter a total or itemize costs in USD. Export your filtered History as CSV or download household records as JSON from **Settings → Household data**.
- **Multiple properties and sharing.** Switch between properties, invite household members, and compare maintenance and spending in **Settings → Property reporting** with cloud Pro or on a self-hosted backend.
- **Responsive layout.** Use the floating tabs on a phone or the sidebar and wider History table on desktop. Choose Light, Dark, or System appearance.

## Screenshots

These screens use a sample household.

### Desktop

**Home**

![Desktop home with upcoming maintenance, recent work, and active projects](readme_assets/desktop-home.png)

**Work history**

![Desktop work history with filters, itemized costs, and CSV export](readme_assets/desktop-history.png)

### Mobile

| Maintenance | Assets |
|:-:|:-:|
| ![Mobile maintenance with scheduled reminders and completion actions](readme_assets/mobile-maintenance.png) | ![Mobile asset list with furnace filter specifications and service history](readme_assets/mobile-assets.png) |

## Data access

Supabase row-level security scopes home records to household members. Members can view and edit shared records, and household owners manage invitations and membership. You can run simpleHome on your own Supabase instance through the self-hosted setup.

Cloud Free covers one property. A Free account can accept a Pro owner’s invitation as its one property. Cloud Pro also enables invitations, multiple properties, and reporting across properties. If Pro ends, records and memberships are retained. Free accounts can access one eligible property, with owned properties taking priority. Collaborators regain access to a shared property when its owner restores Pro.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8 |
| UI | MUI 9 |
| Backend | Supabase Auth and PostgreSQL with row-level security |
| Routing | React Router 7 |
| PWA | Vite PWA plugin and Workbox |
| Hosted deployment | Vercel |

## Getting Started

Use Node.js 22.12 or later.

```bash
git clone https://github.com/simplesuite/simplehome.git
cd simplehome
npm ci
npm run dev
```

Open `http://localhost:3000`. The development app uses the built-in SimpleSuite backend by default.

### Use your own Supabase project

Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` to your project URL and browser publishable or anon key.

For an existing Supabase project, apply the pending simpleHome SQL migrations in order. An existing simpleHome installation only needs the unapplied migrations.

| Migration | Purpose |
|---|---|
| [`20261215000100_simplehome.sql`](https://github.com/simplesuite/simplesuite-selfhost/blob/master/supabase/migrations/20261215000100_simplehome.sql) | Creates the household, work history, asset, project, and reminder schema |
| [`20261215000200_simplehome_delete_projects.sql`](https://github.com/simplesuite/simplesuite-selfhost/blob/master/supabase/migrations/20261215000200_simplehome_delete_projects.sql) | Enables project deletion and keeps linked work entries in History |
| [`20261215000400_simplehome_member_invitations.sql`](https://github.com/simplesuite/simplesuite-selfhost/blob/master/supabase/migrations/20261215000400_simplehome_member_invitations.sql) | Lets household owners find SimpleSuite accounts and send in-app invitations |

simpleHome checks backend settings in this order.

1. Deployment-wide `window.__SUPABASE_CONFIG__` in `public/config.js`.
2. A per-browser override in **Sign in → Configure Backend**, available while signed out.
3. The two `VITE_SUPABASE_*` environment variables.
4. The built-in SimpleSuite backend.

## Self-Hosting

Use the [simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost) migration job and frontend configuration to run simpleHome alongside the other SimpleSuite apps. Set `FRONTEND_APP=simplehome` to run just this frontend, or use the all-frontends Compose file. The frontend container writes `config.js` at startup.

## Vercel

Build with `npm run build` and serve `dist/`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` to select a backend at build time. For confirmation and password reset emails, add your public site URL and its `/reset-password` route to your Supabase Auth redirect allow list. [Supabase redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls)

For the SimpleSuite cloud backend, apply the shared migrations and the [cloud Pro migration](supabase/cloud/20261215000300_simplehome_pro.sql) in timestamp order before deploying the app update. The Pro migration uses the cloud `public.user_entitlements` table with `user_id`, `app_key`, `plan`, and `status` columns. Active and trialing `simplehome` Pro entitlements unlock Pro access. Self-hosted backends use the shared migrations and have full access.

Cloud users can upgrade or manage billing in **Settings → Subscription**. Both Stripe Edge Functions look up the plan in the shared `app_plans` table. Add an active row with `app_key = simplehome`, `plan = pro`, the $5/month Stripe Price ID in `stripe_price_id`, and `https://home.simplesuite.dev/settings` in `settings_url`. The billing webhook writes the `simplehome` entitlement, including `current_period_end` and `cancel_at_period_end`.

## Project Structure

```text
public/
  config.js            Runtime backend settings
src/
  home/                Workspace screens, editors, data access, and exports
  lib/supabase.ts      Supabase client and backend selection
  ui/                  Shared MUI components and theme
  App.tsx              Account screens and household selection
  index.tsx            App entry point and service worker registration
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build the production app |
| `npm run preview` | Preview the production build locally |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and migration guidelines.

## License

simpleHome is licensed under the [GNU Affero General Public License v3](LICENSE).
