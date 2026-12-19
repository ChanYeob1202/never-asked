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

The server listens on `process.env.PORT` when that variable is set, and on port `3000` otherwise. It binds to `0.0.0.0`.

## Published host

Declare Postgres with `cursor-app.json` (`"database": "postgres"`). The platform sets `DATABASE_URL`.

Needed settings:

- `DATABASE_URL` (set by the platform)
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (optional; Google login stays real and reports these names when missing)

Optional overrides:

- `APP_SECRET` (if set, used instead of the secret stored in Postgres)
- `APP_ORIGIN` (if set, used as the public URL; otherwise the browser Origin/Referer is used)

If `APP_SECRET` is unset, the app generates a random secret at runtime and stores it in Postgres so invitation links keep working after restarts.

## Render

Create a Web Service from this repository. The Express server in `server/index.js` handles every route, including `/api` and `/auth`.

Render settings:

- Language: Node
- Branch: `main`
- Root Directory: leave empty
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Health Check Path: `/api/health`

The start command must keep using `npm start` (`node server/index.js`). The server listens on `process.env.PORT`, which Render sets, and binds to `0.0.0.0`.

Environment variables:

- `DATABASE_URL` — existing Neon Postgres connection string. Required. Do not commit this value.
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `NODE_ENV=production` (optional if Render already sets it)
- `NODE_VERSION=20` (or later)

Google OAuth authorized redirect URI, after Render assigns the live URL:

`https://<your-render-host>/auth/google/callback`

On Render, the OAuth origin comes from `RENDER_EXTERNAL_URL`, then the request host. Set `APP_ORIGIN` only if you need to override that. Do not hardcode the live URL or any secrets in the repo.

## Test

```bash
npm start
# in another terminal
npm test
```
