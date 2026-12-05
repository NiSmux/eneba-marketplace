export type SortKey = 'popular' | 'newest' | 'price_asc' | 'price_desc' | 'name_asc'

/**
 * The list filters, each a sidebar group. `os` is a product's operating systems (a product can
 * have several); the others are plain columns on `products`.
 */
export type FacetKey = 'type' | 'os' | 'platform' | 'genre' | 'region'

export interface Product {
  id: number
  slug: string
  name: string
  /** Game, DLC, Gift card, Software or Subscription. */
  type: string
  platform: string
  region: string
  /** Gift cards, software and subscriptions have no genre. */
  genre: string | null
  cover_hue: number
  release_date: string | null
  from_price_cents: number
  currency: string
  offers_count: number
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface ProductsResponse {
  data: Product[]
  meta: PaginationMeta
}

export interface FacetValue {
  value: string
  count: number
}

export interface Facets {
  type: FacetValue[]
  os: FacetValue[]
  platform: FacetValue[]
  genre: FacetValue[]
  region: FacetValue[]
  price_range: { min_cents: number | null; max_cents: number | null }
}

export interface FacetsResponse {
  data: Facets
}

/** Everything the Store page can be filtered by. The URL query string is the single source of truth. */
export interface CatalogFilters {
  q: string
  type: string[]
  os: string[]
  platform: string[]
  genre: string[]
  region: string[]
  /** Cheapest-offer price bounds in integer cents; null = no bound. */
  priceMinCents: number | null
  priceMaxCents: number | null
  sort: SortKey
  page: number
}
