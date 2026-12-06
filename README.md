# Eneba-style game key marketplace

Intern assignment: a small marketplace where sellers offer digital game keys. Search with typo tolerance,
product pages with competing offers, cart with quantities, demo checkout, and order history with the keys.

- **Backend:** Laravel 13 (PHP 8.4), Sanctum bearer tokens, PostgreSQL (Neon). `backend/`
- **Frontend:** React 19 + TypeScript + Vite, Tailwind v4, TanStack Query. `frontend/`
- **Live:** frontend on Vercel, API on Render (free tiers). The API sleeps when idle, so the first request
  after a break can take about a minute.
- Design choices and trade-offs: see [DECISIONS.md](DECISIONS.md).

Demo account: `demo@example.com` / `password`. Payment is simulated; use `4242 4242 4242 4242`
(any future expiry, any CVC). `4000 0000 0000 0002` is declined.

## Run locally

Backend (needs PHP 8.4, Composer and a Postgres database with the `pg_trgm` extension):

```bash
cd backend
composer install
cp .env.example .env          # set DB_* and run: php artisan key:generate
php artisan migrate --seed
php artisan serve             # http://127.0.0.1:8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173 (API URL in .env.development)
```

## Deploy

1. **Database (Neon):** create a project, copy the *direct* connection string (with `?sslmode=require`).
2. **API (Render):** New > Web Service > this repo, Root Directory `backend`, Runtime Docker, free plan.
   Environment variables: see `backend/.env.production.example`. Set `RUN_SEED=true` for the first deploy only.
   Health check path: `/up`.
3. **Frontend (Vercel):** import the repo, Root Directory `frontend`, framework Vite. Environment variable
   `VITE_API_URL=https://<your-render-service>.onrender.com/api`. `vercel.json` makes deep links work.
4. Put the Vercel URL into `CORS_ALLOWED_ORIGINS` on Render and redeploy.
