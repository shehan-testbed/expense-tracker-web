# Expense Tracker Web

Web client for the Personal Expense Tracker. React, TypeScript, Vite, Tailwind CSS and Recharts.
The API lives in a separate repository, `expense-tracker-api`, and documents its endpoints there.

## Getting started

Requires Node.js 22.12+ and the API running on http://localhost:4000.

```bash
npm install
cp .env.example .env
npm run dev             # http://localhost:5173
```

If the API database was seeded, log in with `demo@example.com` / `demo1234`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check and build static files into `dist/` |
| `npm run preview` | Serve `dist/` locally, without the `/api` proxy |
| `npm test` | Run the tests |
| `npm run typecheck` | Type-check only |

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Base URL of the API |
| `VITE_CURRENCY` | `USD` | Currency code used to display amounts |
| `API_PROXY_TARGET` | `http://localhost:4000` | Where the dev server forwards `/api` |

`VITE_*` values are compiled into the JavaScript when you run `npm run build`. Changing them
afterwards, for example on a server, has no effect until you rebuild.

## Structure

```
src/
  api/          HTTP client, endpoint functions and response types
  auth/         Session state (current user, sign in/out)
  components/   Reusable UI, including the charts
  hooks/        useAsync data-loading hook
  pages/        One component per screen
  utils/        Date and money helpers
  App.tsx       Routes
tests/          Unit and component tests
```

## Notes for deployment

- The build output is static: any web server can host `dist/`.
- Routing happens in the browser, so unknown paths must fall back to `index.html`.
- With `VITE_API_BASE_URL=/api`, the web server must forward `/api` to the API. With a full URL,
  add the site's origin to `CORS_ORIGINS` in the API instead.
- The login token is kept in `localStorage`. That is simple, but any script running on the page
  can read it; an `HttpOnly` cookie is a common hardening step.
