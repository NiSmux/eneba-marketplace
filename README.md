# Eneba-style game key marketplace

A small marketplace for digital game keys, built for the Eneba Intern Assignment 2027. Several sellers offer
the same product at different prices; a buyer can search, compare offers, fill a cart, "pay" and receive a
unique key.

| | |
|---|---|
| **Live site** | https://eneba-marketplace-puce.vercel.app/ |
| **API** | https://eneba-marketplace-26pt.onrender.com/api (health check: `/api/health`) |
| **Demo login** | `demo@example.com` / `password` (or register a new account) |
| **Test cards** | `4242 4242 4242 4242` succeeds · `4000 0000 0000 0002` declined · `4000 0000 0000 9995` insufficient funds (any future expiry, any CVC) |
| **AI chat history** | https://claude.ai/share/2297802c-5dc5-4565-af79-3a886c31cd5b |

> The API runs on Render's free plan and sleeps when idle, so the **first request after a break can take
> about a minute**. After that it is fast.

All game titles are plain text; the sellers, prices, stock and keys are generated sample data. Cover art is a
generated gradient. Nothing here is affiliated with Eneba and nothing can actually be bought.

---

## What you can do

- **Browse and search** the Store: typo-tolerant search ("cybrepunk" finds Cyberpunk) with a suggestions
  dropdown; filters for platform, region, type, genre, operating system and price; sorting; pagination.
- **Homepage** with banners, best sellers and deals.
- **Product page:** best price in a sticky purchase panel, all seller offers (recommended one highlighted),
  other versions of the same game, description, activation guide, system requirements (PC) and details.
- **Cart:** quantities (max 10 or the stock), per-line totals, and a check against the server every time it
  opens (price changed, only N left, sold out). Works without an account.
- **Checkout (signed-in only):** simulated card payment, then the keys are shown on a confirmation page and
  stay available in **My orders**.
- **Accounts:** register, sign in, sign out.

## How it works

```
Browser (React SPA on Vercel)  --JSON over HTTPS-->  Laravel API (Docker on Render)  -->  Postgres (Neon)
```

- **Backend:** Laravel 13 (PHP 8.4), Sanctum bearer tokens, PostgreSQL with `pg_trgm` for fuzzy search.
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router.
- **Data model:** `products` (a specific sellable thing: game + platform + region), `offers` (a seller's price for
  a product), `game_keys` (one row per key; unsold = not attached to an order), `orders` and `order_items`
  (which snapshot name and price at purchase time).

### The parts worth a closer look

- **A key can never be sold twice.** Checkout runs in one transaction and claims keys with
  `SELECT … FOR UPDATE SKIP LOCKED`, so two buyers racing for the last key never get the same one. If the
  payment is declined or keys run out, everything rolls back and nothing is sold.
- **Prices are never trusted from the browser.** The cart only remembers offer ids and quantities (plus a
  price snapshot used for the "price changed" message). The server recomputes every price at checkout.
- **Retries are safe.** The checkout request carries an `Idempotency-Key`; sending it again returns the same
  order instead of charging twice.
- **Money is integer cents** everywhere on the wire and in the database.
- **Keys stay hidden** unless an order is delivered: the key column is hidden from JSON by default.
- **Consistent errors:** every `/api` failure is `{ "message": string, "errors"?: { field: string[] } }`.

The reasoning behind each choice, including what was left out on purpose, is in [DECISIONS.md](DECISIONS.md).

## API overview

All routes are under `/api`. Prices are integer cents. 🔒 = needs `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/products` | Catalog. Query: `q`, `platform`, `region`, `type`, `genre`, `os` (comma-separated lists), `price_min`, `price_max`, `sort`, `page`, `per_page` |
| GET | `/products/{slug}` | Product details with in-stock offers (cheapest first) and related versions |
| GET | `/filters` | Filter options with counts for the current search |
| GET | `/offers?ids=1,2` | Live price and stock for cart lines |
| GET | `/home/banners`, `/home/best-sellers`, `/home/deals` | Homepage blocks |
| POST | `/auth/register`, `/auth/login` | Create account / sign in, returns a token (throttled 10/min) |
| POST | `/auth/logout` 🔒 · GET `/auth/me` 🔒 | Sign out / current user |
| POST | `/checkout` 🔒 | Body: `items: [{offer_id, quantity}]` + card fields; header `Idempotency-Key`. Returns the paid order with its keys |
| GET | `/orders` 🔒 · `/orders/{id}` 🔒 | Order history / one order with keys (only your own) |
| GET | `/health` | Database reachability check |

## Run it locally

Requirements: PHP 8.4, Composer, Node 20+, and a PostgreSQL database that allows the `pg_trgm` extension
(a free [Neon](https://neon.tech) database works, or a local Postgres).

**Backend**

```bash
cd backend
composer install
cp .env.example .env            # then fill in the DB_* values
php artisan key:generate
php artisan migrate --seed      # creates tables, ~230 products, sellers, keys, demo user
php artisan serve               # http://127.0.0.1:8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

The frontend reads the API address from `VITE_API_URL` (default `http://127.0.0.1:8000/api`, see
`frontend/.env.example`). Windows PowerShell users: use `curl.exe`, not `curl`, to call the API by hand.

## Deploy

1. **Database (Neon):** create a project and copy the *direct* connection string (not "pooled"), ending in
   `?sslmode=require`.
2. **API (Render):** New → Web Service from this repo. Root Directory `backend`, runtime Docker, free plan,
   health check path `/up`. Set the variables listed in `backend/.env.production.example`
   (`APP_KEY`, `DB_CONNECTION=pgsql`, `DB_URL`, `APP_URL`, `CORS_ALLOWED_ORIGINS`, …). Set `RUN_SEED=true`
   for the first deploy only, then remove it. Every start applies pending migrations automatically.
3. **Frontend (Vercel):** import the repo, Root Directory `frontend` (framework: Vite), environment variable
   `VITE_API_URL=https://<your-service>.onrender.com/api`. `frontend/vercel.json` makes deep links such as
   `/product/…` work.
4. Put the Vercel URL (no trailing slash) into `CORS_ALLOWED_ORIGINS` on Render and redeploy.

## Project layout

```
backend/
  app/Http/            controllers, form requests, API resources
  app/Services/        ProductCatalog (search/filters), CheckoutService, payment gateway (simulated)
  app/Models/          Product, Offer, Seller, GameKey, Order, OrderItem, User, Banner
  database/            migrations and deterministic seeders
  routes/api.php       every endpoint
  Dockerfile           production image used by Render
frontend/
  src/pages/           one component per route
  src/features/        data access and logic per area: catalog, product, cart, auth, orders, search, home
  src/components/      shared UI (layout, search box, product cards, cart line, tabs …)
  src/lib/             API client, money formatting, small hooks
DECISIONS.md           design decisions and trade-offs
```

## Known limitations

- Payment is simulated; no real card data is ever processed or stored.
- No seller dashboard, reviews, wishlist, currency conversion or key emails (keys show on screen and in
  order history).
- The cart lives in the browser (localStorage), so it is not shared between devices.
- Automated checks so far were end-to-end browser runs against a mock of the API contract; there is no
  PHPUnit suite yet.
