# Decisions and trade-offs

## Stack
- **Backend:** Laravel + Sanctum (REST). **Frontend:** React + TypeScript (Vite). **DB:** Postgres on Neon.
- **Hosting:** Vercel (frontend), Render via Docker (backend; Render has no native PHP runtime).
- **Monorepo:** `/backend` and `/frontend`, so reviewers get one link.

## Data model
- **Platform and region live on the product, not the offer.** A product is a specific
  sellable thing ("Elden Ring, Steam, Global"). Offers are different sellers of that same
  thing, so comparing their prices is meaningful. This mirrors how Eneba lists products.
- **Money is stored as integer cents** (`price_cents`, `total_cents`) to avoid float errors.
  The frontend formats it with `Intl.NumberFormat`.
- **Digital keys are rows** (`game_keys`). `order_item_id IS NULL` means in stock. A partial
  index keeps the availability lookup fast. In checkout we will lock a key row with
  `FOR UPDATE SKIP LOCKED` inside a transaction so a key can never be sold twice.
- **`GameKey::$hidden = ['code']`:** a key can never leak in JSON by accident; only order
  delivery reveals it deliberately.
- **Order items snapshot** the product name and unit price, so order history stays stable.
- **Seed data is generated and deterministic** (`mt_srand`), ~230 products. Real game titles
  are used as plain text only; no scraped Eneba assets. Cover art is a generated gradient
  (`cover_hue`).

## API conventions
- All errors on `/api/*` are JSON: `{ "message": string, "errors"?: { field: string[] } }`.
- 404s never leak model class names.
- Lists use Laravel's paginator shape (`data`, `links`, `meta`); single items are wrapped in `data`.

## Auth (planned)
- Sanctum **Bearer tokens**, not cookie sessions. Cross-domain cookies between Vercel and
  Render (CORS, CSRF, third-party cookie blocking) are a common source of bugs; a token in the
  `Authorization` header avoids all of it.

## Search (planned)
- Postgres `pg_trgm` (GIN trigram index on `products.name`) for typo-tolerant and partial matches,
  with no extra infrastructure to host.

## Payment (planned)
- Simulated: a fake card form; the backend marks the order paid and delivers keys. A magic
  card number triggers a declined payment to exercise the failure path.

## Scope cuts
No seller dashboard, reviews, wishlist, i18n/currency conversion, or key emails (keys show on
screen and in order history).
