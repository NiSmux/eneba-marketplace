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

## Catalog API (phase 2)
- **One service, two endpoints.** `GET /api/products` (the grid) and `GET /api/filters` (the sidebar)
  both go through `ProductCatalog`, so the sidebar can never disagree with the grid about what a
  filter means. Controllers stay thin; validation lives in one `ProductIndexRequest`.
- **"From" price is a joined aggregate** (`MIN(price_cents)`, `COUNT(*)` per product). The price
  filter, the price sort and the price shown on the card all need the same number, so it is computed
  once per product instead of three times. It is an inner join: a product with no offers can't be bought,
  so it is hidden. At real scale this would be denormalized onto `products` and kept up to date when
  offers change; at a few hundred rows the join is faster to build and impossible to get out of sync.
- **Faceted counts.** Each sidebar group is counted with every *other* filter applied but not its own.
  Ticking "Steam" therefore still shows how many Xbox products match the remaining filters, which is what
  lets users switch or add a value. A ticked value that currently has 0 matches stays visible so it can be unticked.
- **List filters are comma-separated** (`?platform=Steam,Xbox`), money is **integer cents** on the wire
  (`price_min`, `price_max`); only the browser URL uses euros (`?min=5`), because people read that one.
- **"Popular" = most competing offers.** There is no sales data, and more sellers is a fair proxy.
- **Stable pagination.** Every sort ends with `products.id` as a tie-breaker; without it, rows with equal
  sort values can jump between pages and appear twice or not at all.
- **Validation errors are 422 in the standard error shape.** `gte:price_min` is only added when `price_min`
  is present, because Laravel's `gte` rule fails when the field it compares against is missing.
- Search is a plain escaped `ILIKE` for now (user-typed `%` and `_` are escaped); phase 3 replaces it with `pg_trgm`.

## Frontend (phase 2)
- **Filter state lives in the URL**, not component state: links are shareable, refresh keeps filters, Back/Forward
  step through filter changes, and every component reads the same state without a store. Unknown or malformed
  params fall back to defaults instead of throwing. Any filter change resets `page` to 1; price typing uses
  `replace` so Back isn't flooded with entries.
- **TanStack Query for server state.** The query key holds every input of the request, so each filter combination
  is its own cache entry (revisiting one is instant). `placeholderData: keepPreviousData` keeps the old grid on screen
  (dimmed) while the next one loads instead of flashing a skeleton on every click, and the abort `signal` cancels
  stale requests so a slow old response can never overwrite a newer one. Sort and page are left out of the sidebar's
  key because they don't change the counts.
- **Price inputs are debounced (500 ms)** through a local draft, so typing is never interrupted by a re-render;
  the URL is the source of truth and pulls in outside changes (Back, "Clear filters") without rewriting text the user
  is still typing.
- **Tailwind v4 with tokens in one `@theme` block** (`src/index.css`). Colors were sampled from screenshots of
  eneba.com; the font is Montserrat, an open geometric face close to the original. Logo is a text wordmark; icons are
  Lucide (open source). Cover art is generated from `cover_hue`, since we don't ship copyrighted covers.
- **React Router is pinned to v7.** v8 requires Node >= 22.22; the v7 API used here is identical.
- **Not built yet, on purpose:** cashback badges (no cashback in the data model), wishlist, account/cart icons
  (they arrive with auth and checkout, so there are no dead buttons).

## Catalog extensions (phase 2b)
- **`products.type`** (Game, DLC, Gift card, Software, Subscription) is a column, like platform and region.
  It was added with a *new* migration instead of editing the old one: a committed migration is history, and
  new ones are how a real database evolves. `genre` became nullable, because gift cards, software and
  subscriptions have no genre; the genre facet skips NULL so it never shows an empty "option".
- **Operating systems are a table** (`product_operating_systems`, composite primary key), not a comma-separated
  column: a product runs on several systems and the sidebar must filter and count by each one. The filter is
  `products.id IN (subquery)` ("has any of these"), which cannot duplicate product rows the way a join would when
  two selected systems both match.
- **Seeding rules for OS:** PC platforms (Steam, Epic Games, EA App) run on Windows, plus Mac/Linux for a short
  hand-picked list of games that really ship there; consoles have none. Software, VPNs and mobile gift cards
  carry explicit systems (Android and iOS come from those). Platforms `Microsoft` and `Other` were added for
  items that don't belong to a store.
- **Seed data stays deterministic and the original games keep their ids and prices:** new item kinds are
  generated after the games, and OS rows are inserted in batches instead of one query per product.
- **Gift cards are priced differently:** a narrow spread around face value (a 10 EUR card never costs 5 EUR),
  no platform or region markup, and USD cards at 0.93 x the face value.
- **Sidebar:** groups follow eneba.com's order. A group nothing in the current results belongs to is hidden unless
  something in it is still ticked. Product cards for gift cards, software and subscriptions omit "(Platform)" from
  the title because the name already says what they are.
- **Pagination** always shows the first and last page plus 2 pages on each side of the current one, with an
  ellipsis for any gap, even a single skipped page (page 5 of 50: `1 … 3 4 5 6 7 … 50`). The logic is a pure function
  (`lib/pagination.ts`), checked against the examples and edge cases. A page past the end (`?page=999`) shows a
  "that page doesn't exist" state with a way back instead of an empty store.
- **Search box inside a filter group** appears only for lists longer than 8 options (the same threshold as the
  "N more" toggle) and is based on the *current* list, so it appears and disappears as other filters change it.
  Search looks through all options, not just the visible ones, is case-insensitive, and Escape or the X clears it.

## Auth (step 4a)
- Sanctum **Bearer tokens**, not cookie sessions. Cross-domain cookies between Vercel and Render (CORS,
  CSRF, third-party cookie blocking) are a common source of bugs; a token in the `Authorization` header
  avoids all of it.
- Endpoints: `POST /api/auth/register`, `POST /api/auth/login` (both return `{token, user}`, throttled to
  10/min per IP), `POST /api/auth/logout` (revokes only the current token), `GET /api/auth/me`.
- Emails are lower-cased and unique; passwords 8-72 chars (72 = bcrypt's real limit). Login gives the same
  422 "credentials do not match" for unknown email and wrong password (no account enumeration).
- Token lives in localStorage so a refresh keeps you signed in. Known trade-off: readable by injected
  scripts (XSS), unlike an httpOnly cookie. Accepted because of the cross-domain setup; tokens can be
  revoked server-side. The API layer clears the token on any 401, so an expired/revoked token signs the
  user out instead of leaving a broken session. Sign-in/out is synced across tabs.
- Frontend guard `RequireAuth` redirects to `/login?next=...`; `next` is accepted only if it is an in-app
  path (no open redirect). The API enforces the same rule: the guard is only UX.

## Search (step 1)
- No separate endpoint: `GET /api/products?q=` does the search, so the header dropdown and the
  results page (the Store page) can never disagree on matches or ranking.
- Match = case-insensitive substring (`ILIKE`, with `%`/`_` escaped) OR `word_similarity(q, name) >= 0.5`
  (Postgres `pg_trgm`, GIN index, no extra infrastructure). Threshold picked by measuring: typos such as
  "cyberpnk", "mincraft", "gamepass" score >= 0.58, unrelated junk <= 0.14; 0.4 added noise, 0.6 lost typos.
- Under the default sort, results are ranked by relevance (name starts with / a word starts with the term,
  then similarity), then popularity. Any explicit sort the user picks wins over relevance.
- Frontend: debounced (250 ms) suggestions from 2 characters, ARIA combobox with arrow/Enter/Escape,
  "See all results" row, previous suggestions kept (dimmed) while the next load, input synced with URL `q`.
- Known trade-off: suggestions list product variants (same game on different platforms/regions), shown
  with platform and region so they are distinguishable.

## Product page and cart (step 2)
- `GET /api/products/{slug}`: details plus only offers that still have an unsold key (`EXISTS` on
  `game_keys`), cheapest first, each with seller rating/sales and stock. Unknown slug = standard 404.
- Cart in localStorage (`eneba.cart.v2`, see "Cart v2" below; v1 was a plain list of offer ids). A tiny external store + `useSyncExternalStore` keeps header badge,
  buttons and cart page in sync, including across browser tabs.
- `GET /api/offers?ids=1,2,3` returns live price and stock for the cart lines (max 50). Unknown ids are
  omitted and sold-out offers come back with `stock: 0`, so the cart flags them and leaves them out of the
  total instead of silently dropping lines. Checkout (step 4) will recompute prices server-side anyway.

## Homepage (step 3)
- Three blocks, three endpoints, three backend services, so nothing is hardcoded in the frontend and a
  block can fail without taking the page down (each shows its own "Try again"):
  - `GET /api/home/banners`: `BannerService` over the `banners` table (title, subtitle, CTA, in-app link,
    hue, position, active flag). No active banners = block hidden.
  - `GET /api/home/best-sellers?limit=`: `BestSellerService` over the `best_sellers` ranking table, one
    entry per game title. Seeded here; in production a scheduled job would refresh it from order data.
  - `GET /api/home/deals?limit=`: `DealService`, computed live from `offers`: products with >= 3 offers
    whose cheapest offer is >= 15% below the average offer. The badge shows that saving. No table, so a deal
    can never advertise a price nobody sells at.
- `HomeContentSeeder` only replaces `banners` and `best_sellers` and can be run alone, so the live catalog
  is not reseeded: `php artisan db:seed --class=HomeContentSeeder`.
- Banners are generated gradients (no copyrighted artwork); no auto-advance, so nothing moves by itself.

## Checkout, payment and orders (step 4b)
- `POST /api/checkout` (signed-in only) takes offer ids + card fields. Card data is validated (format, Luhn
  checksum, expiry) and passed to a `SimulatedGateway`; it is never stored. Test numbers pick the outcome:
  `4242...4242` succeeds, `4000...0002` is declined, `4000...9995` insufficient funds. Swapping in a real
  provider means replacing that one class.
- `CheckoutService` does everything in one DB transaction, all or nothing:
  - prices are read from `offers` on the server (a price sent by the client is ignored);
  - each key is claimed with `SELECT ... FOR UPDATE SKIP LOCKED`, offers locked in id order. Two buyers racing
    for the last key: one gets it, the other skips the locked row and gets "just sold out" (409), never the
    same key twice and never a deadlock. Verified with concurrent sessions;
  - declined payment or any missing key rolls everything back: no order, no key sold.
- Idempotency: the browser sends an `Idempotency-Key` per checkout page visit; a repeated request (double
  click, retry after a timeout) returns the first order (200) instead of buying again. Unique on
  `(user_id, key)`, and a race between two identical requests is handled too.
- Order lines snapshot product, platform, region, seller and price, so history never changes after the fact.
- `GET /api/orders` lists the user's orders **without** key codes; `GET /api/orders/{id}` includes them.
  Another user's order is a plain 404 (no enumeration). `GameKey::$hidden = ['code']` keeps codes out of
  JSON by accident; the order resource reveals them explicitly.
- Known limit: a declined payment leaves no record (the transaction rolls back). A real system would also
  store failed attempts for fraud review.

## Product page redesign (step 5)
- Two columns: content on the left, a sticky purchase panel (best in-stock offer) on the right; on mobile the
  panel sits right under the title. "Buy now" puts the offer in the cart and opens checkout. A guest is sent
  to login and returns to checkout, because the checkout route is behind the sign-in guard and the cart lives
  in the browser. Existing cart items are kept.
- `GET /api/products/{slug}` now returns every offer: in-stock cheapest first, sold-out last (shown disabled),
  plus publisher, languages, PC system requirements, an activation guide and related products.
- "Players also viewed" = other platform/region versions of the same name first, topped up to 4 with the most
  popular products of the same type (and genre). Gift cards have no variants, so an empty row would
  otherwise appear.
- Publisher, languages and system requirements are deterministic sample data (`App\Support\ProductDetails`,
  loaded by `ProductDetailsSeeder`, which updates only those columns and can be run on its own). PC
  requirements exist only for base games on PC platforms and are tiered by genre. Activation guides are
  generic text per platform (`App\Support\ActivationGuide`), not per-game instructions.
- Tabs follow the ARIA tabs pattern (arrow keys, Home/End). Detail rows without a value are omitted.

## Cart v2: quantities and validation
- A line is `{offerId, quantity, priceCents, slug}`. Adding an offer already in the cart raises its quantity
  (max 10 per offer, or the offer's stock) instead of adding a second line. Old v1 carts are migrated.
- The price in storage is only a snapshot used to say "price changed from X to Y". Real prices and stock are
  re-fetched from `/api/offers?ids=` every time the cart or checkout opens, and checkout recomputes everything
  on the server (a price sent by the client is ignored).
- Messages: price changed (informational, "Got it" dismisses), only N left (blocks checkout, "Set to N" fixes
  it), sold out / no longer available (blocks checkout; Remove, plus a link to the product's other offers).
- Checkout API takes `items: [{offer_id, quantity 1..10}]`. It locks N unsold keys per offer with
  `FOR UPDATE SKIP LOCKED` in one transaction, so it is still all-or-nothing and two buyers never get the same
  key. Not enough keys = 409 "Only N left", nothing sold. One order item per offer carries `quantity` and
  `keys[]` (not one row per key), so the order shows unit price x quantity.
- The buying flow (`/cart`, `/checkout`, `/checkout/success/:id`) uses a slim header with logo and a
  Cart > Payment > Receive key progress, no search or nav. The confirmation is its own route instead of a
  navigation-state flag, so reloading it still works. `/orders/:id` keeps the normal layout.

## Scope cuts
No seller dashboard, reviews, wishlist, i18n/currency conversion, or key emails (keys show on
screen and in order history).
