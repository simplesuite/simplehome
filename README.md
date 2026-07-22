<p align="center">
  <img src="public/simplehome.png" alt="simpleHome screenshot" width="250" />
</p>

<h1 align="center">simpleHome</h1>

<p align="center">
  A simple, open-source home maintenance and projects app built with React, TypeScript, and Supabase. Stay on top of maintenance, organize renovation projects, store records.
</p>

<p align="center">
  NOTE: this app is not currently functional. This is an in-progress project that is not yet close to a functional state. I would love to have some outside contributions, but please don't expect a working project yet.
</p>

<p align="center">
  <a href="https://github.com/simplesuite/simplehome/blob/main/LICENSE"><img src="https://img.shields.io/github/license/simplesuite/simplehome" alt="License" /></a>
  <a href="https://github.com/simplesuite/simplehomestargazers"><img src="https://img.shields.io/github/stars/simplesuite/simplehome" alt="Stars" /></a>
  <a href="https://github.com/simplesuite/simplehome/issues"><img src="https://img.shields.io/github/issues/simplesuite/simplehome" alt="Issues" /></a>
  <a href="https://supabase.com"><img src="https://supabase.com/badge-made-with-supabase.svg" alt="Made with Supabase" /></a>
</p>

---

## What is simpleHome?

placeholder

## Features to come

- **Multiple properties** — Create and switch between separate budgets
- **Maintenance Tracking** — Log income and expenses with split-transaction support
- **Shared Logging** — Share properties with family - anyone can add or view items
- **Analytics** — See some stats on your maintenance, costs, etc.
- **Recurrance Reminders** — Set a schedule to remind you to perform maintenance
- **CSV export** — Download your data anytime
- **Dark & light mode** — Respects your preference
- **Installable PWA** — Add to home screen on any device
- **Self-hostable** — Run on your own server via [simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost)

## Screenshots to come

## Data notice

Your data is protected by RLS policies within Supabase. Only you and those you share it with can view it.

Your data will never be sold, marketed, given away, whatever. It STAYS in simpleHome and will never leave. If you are extra concerned about data privacy / security, please self-host the backend - and the front end if you want.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite |
| UI | MUI 7 (Material UI) |
| State | Zustand |
| Backend | Supabase (auth, database, real-time) |
| Routing | react-router-dom v7 |
| PWA | vite-plugin-pwa |
| Testing | Vitest |
| Deployment | Vercel |

## Getting Started

### Quick Start (Development)

```bash
# Clone the repo
git clone https://github.com/simplesuite/simplehome.git
cd simplebudget

# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev
```

## Self-Hosting

To self-host simpleBudget (along with the other simpleSuite apps and the Supabase backend), see the **[simplesuite-selfhost](https://github.com/simplesuite/simplesuite-selfhost)** repository. It has everything needed to run each frontend and the backend on your own infrastructure.

### Environment Variables

The app works out of the box with the default Supabase project. To connect your own:

```bash
cp .env.example .env.local
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` in `.env.local`.

## Project Structure

```
src/
├── components/
│   ├── modals/          # Dialog components (AddTransaction, EditCategory, etc.)
│   ├── subcomponents/   # Shared UI (AppToolbar, BudgetSection, etc.)
│   └── extras/          # Utilities (api_functions, GrabBudgetData, etc.)
├── store/               # Zustand stores (globalStore, tableStore, notificationStore)
├── lib/                 # Supabase client, notifications, offline sync
└── test/                # Unit tests
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm test` | Run unit tests |

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the [GNU AGPL v3](LICENSE).
