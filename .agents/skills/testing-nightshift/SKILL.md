# Testing Nightshift

## Overview
Nightshift is a Next.js 16 app that displays Linear issues. It uses Tailwind v4, ShadCN UI, and fetches data from the Linear GraphQL API via server-side route handlers.

## Devin Secrets Needed
- `LINEAR_API_KEY` — Linear personal API key for fetching issues. Generate at https://linear.app/settings/api

## Running the Dev Server
```bash
cd /home/ubuntu/repos/Nightshift
LINEAR_API_KEY="${LINEAR_API_KEY}" npm run dev
```
Server starts at `http://localhost:3000`.

## Pages to Test
- **Dashboard (`/`)**: Summary cards, donut chart (Issues by Status), recent issues list
- **Issues (`/issues`)**: Full data table with sort, filter, search, pagination

## Key UI Components
- **Sidebar**: Left nav with collapse/expand button at bottom. Active item has left accent border.
- **Status badges**: Dot + text pattern (colored circle + status name)
- **Priority icon**: Ascending bar chart (4 bars filled by priority level)
- **Pagination**: "1–20 of N" with icon-only arrow buttons

## Known Issues / Gotchas
- **Next.js devtools overlay**: In dev mode, a floating "N" icon appears at the bottom-left corner and can obscure the sidebar collapse/expand button. This does not appear in production.
- **Recharts SSR warning**: The donut chart logs "width(-1) and height(-1)" warnings on initial load — this is a known Recharts hydration issue, not a bug.
- **Font**: Uses Nunito Sans (Avenir alternative) via Google Fonts. Geist Mono is used for monospace elements (issue IDs).
- **Dark mode only**: The app uses `.dark` class on `<html>`. Light mode variables exist but are not actively used.

## Build & Lint
```bash
npm run lint   # 0 errors expected (1 warning about TanStack Table is known)
npm run build  # Should compile successfully
```

## Vercel Preview
PRs to `main` get automatic Vercel preview deployments. The preview URL appears in the PR comments from the Vercel bot. Note: `LINEAR_API_KEY` must be set in Vercel environment variables for the preview to render data.
