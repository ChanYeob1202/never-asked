# Never Asked

Mobile-first web app for asking family meaningful questions and keeping their voice answers.

## Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js + Express
- Database: Postgres when `DATABASE_URL` is set; PGlite in `.pglite/` locally
- Audio: stored as `BYTEA` in the `recordings` table
- Auth: email + password sessions; Google OAuth when credentials exist

## Run

```bash
npm install
npm start
```

Open http://127.0.0.1:3000

## Published host

Declare Postgres with `cursor-app.json` (`"database": "postgres"`). The platform sets `DATABASE_URL`.

Needed settings:

- `DATABASE_URL` (set by the platform)
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (optional; Google login stays real and reports these names when missing)

Optional overrides:

- `APP_SECRET` (if set, used instead of the secret stored in Postgres)
- `APP_ORIGIN` (if set, used as the public URL; otherwise the browser Origin/Referer is used)

If `APP_SECRET` is unset, the app generates a random secret at runtime and stores it in Postgres so invitation links keep working after restarts.

## Vercel

The Express server in `server/index.js` handles every route, including `/api` and `/auth`. `vercel.json` sets the Framework Preset to Express so Vercel does not serve the app as static files.

Vercel project settings:

- Framework Preset: Express
- Root Directory: `.`
- Build Command: default (`npm run build`) or empty
- Output Directory: leave unset; do not set it to `public`
- Install Command: `npm install`
- Node.js Version: 20.x or later

Environment variables:

- `DATABASE_URL` — Postgres connection string. Required. The published host does not use local PGlite.
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Google OAuth authorized redirect URI:

`https://never-asked.vercel.app/auth/google/callback`

On Vercel production, the OAuth origin is `https://never-asked.vercel.app` from the deployment host. `APP_ORIGIN` can override that if needed. Do not hardcode secrets in the repo.

## Test

```bash
npm start
# in another terminal
npm test
```
