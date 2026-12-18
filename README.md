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

It's a mobile-first progressive web app (PWA) you can install on iOS, Android, or desktop, or self-host with Docker. The hosted version is free for a single property, with a paid Pro plan for sharing and multiple properties. Self-hosting has every feature, free.

## Features

- **Work history** — Log repairs, maintenance, and one-off jobs. Backdate work, add notes, and link entries to an area, asset, or project
- **Maintenance reminders** — Schedule one-time, annual, or completion-based repeats. Complete a reminder to log the work, delay it, or dismiss that occurrence
- **Assets** — Keep model numbers, installation dates, manual links, custom specifications, and service history together
- **Small projects** — Track checklists, status, estimates, and actual spending from linked work entries
- **Costs and exports** — Enter a total or itemize costs in USD. Export History as CSV or download household records as JSON
- **Multiple properties** — Switch between properties *(Pro on the hosted version; free accounts get one property)*
- **Household sharing** — Invite household members to view and edit shared records *(Pro on the hosted version)*
- **Property reporting** — Compare maintenance and spending across properties *(Pro on the hosted version)*
- **Dark & light mode** — Light, Dark, or System appearance
- **Responsive layout** — Floating tabs on a phone, sidebar and wider History table on desktop
- **Installable PWA** — Add to home screen on any device
- **Self-hostable** — Run on your own server via [simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost)

### Free vs. Pro on the hosted version

Everything not listed here is free on the hosted version. Self-hosted installs always have all features.

| Feature | Free | Pro |
|---------|:----:|:---:|
| Work history, reminders, assets, projects | ✅ | ✅ |
| CSV and JSON exports | ✅ | ✅ |
| Number of properties | 1 | Unlimited |
| Invite household members | | ✅ |
| Property reporting | | ✅ |

A Free account can accept a Pro owner's invitation as its one property.

## Screenshots

These screenshots show Maple House, a sample household, in dark mode.

### Desktop

**Home**

![Desktop home with upcoming maintenance, recent work, and active projects](readme_assets/desktop-home.png)

**Work history**

![Desktop work history with filters, itemized costs, and CSV export](readme_assets/desktop-history.png)

### Mobile

| Home | Maintenance | Assets |
|:-:|:-:|:-:|
| ![Mobile home with upcoming maintenance, active projects, and bottom navigation](readme_assets/mobile-home.png) | ![Mobile maintenance with scheduled reminders and completion actions](readme_assets/mobile-maintenance.png) | ![Mobile asset list with furnace filter specifications and service history](readme_assets/mobile-assets.png) |

## Data notice

Supabase row-level security scopes home records to household members. Members can view and edit shared records, and household owners manage invitations and membership. If you are extra concerned about data privacy, self-host the backend.

If Pro ends, records and memberships are retained. Free accounts can access one eligible property, with owned properties taking priority. Collaborators regain access to a shared property when its owner restores Pro.

## Background of this Project / Disclaimers

I did NOT make this to make money. I made it to have one easy place to keep track of what has been done around the house, what it cost, and what needs attention next.

The hosted version's Pro plan is ONLY there to cover hosting fees from supabase and vercel. The core features are free on the hosted version, and if you self-host the backend, every feature is free - FOREVER.

Most home maintenance apps I tried were either too complicated to keep up with, or too simple to be useful. I wanted something I could actually maintain, with full control of my data. So I kept it simple: a history of work, reminders for what's next, and a place for the details of the things in your home.

You may notice there aren't any issues in here. Feel free to add some if you wish.

## A Simpler, Open-Source Alternative To

- HomeZada
- Dwellin
- HomeQueue
- Spreadsheets and notes apps used as a home maintenance log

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
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The development app uses the built-in SimpleSuite backend by default.

### Environment Variables

Copy `.env.example` to `.env.local`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` to your project URL and browser publishable or anon key.

For an existing Supabase project, apply the simpleHome migrations from [simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost/tree/master/supabase/migrations) in timestamp order. An existing simpleHome installation only needs the migrations it hasn't applied yet.

simpleHome checks backend settings in this order.

1. Deployment-wide `window.__SUPABASE_CONFIG__` in `public/config.js`.
2. A per-browser override in **Sign in → Configure Backend**, available while signed out.
3. The two `VITE_SUPABASE_*` environment variables.
4. The built-in SimpleSuite backend.

## Self-Hosting

Use the [simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost) migration job and frontend configuration to run simpleHome alongside the other SimpleSuite apps. Set `FRONTEND_APP=simplehome` to run just this frontend, or use the all-frontends Compose file. The frontend container writes `config.js` at startup.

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
| `pnpm dev` | Start the development server |
| `pnpm build` | Type-check and build the production app |
| `pnpm preview` | Preview the production build locally |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and migration guidelines.

## License

simpleHome is licensed under the [GNU Affero General Public License v3](LICENSE).
