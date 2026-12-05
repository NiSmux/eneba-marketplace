import { centsToEuros, eurosToCents } from '../../lib/money'
import type { CatalogFilters, FacetKey, SortKey } from './types'

// Sidebar order. The same keys are used in the page URL and in the API query string.
export const FACET_KEYS: FacetKey[] = ['type', 'os', 'platform', 'genre', 'region']

export const DEFAULT_SORT: SortKey = 'popular'

export const PER_PAGE = 24

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name_asc', label: 'Name: A-Z' },
]

export const EMPTY_FILTERS: CatalogFilters = {
  q: '',
  type: [],
  os: [],
  platform: [],
  genre: [],
  region: [],
  priceMinCents: null,
  priceMaxCents: null,
  sort: DEFAULT_SORT,
  page: 1,
}

function parseList(value: string | null): string[] {
  if (!value) return []
  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))]
}

function isSortKey(value: string | null): value is SortKey {
  return SORT_OPTIONS.some((option) => option.value === value)
}

/**
 * URL -> filters. Never throws: anything unrecognised (a hand-edited or stale link)
 * falls back to a default, so a bad URL can never crash the page.
 *
 * URL shape: /store?q=hades&type=DLC&os=Windows,Mac&platform=Steam,Xbox&region=Europe&min=5&max=30&sort=price_asc&page=2
 * (min and max are in euros here because humans read URLs; everything else on the wire is cents.)
 */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const sort = params.get('sort')
  const page = Number.parseInt(params.get('page') ?? '', 10)

  return {
    q: (params.get('q') ?? '').trim(),
    type: parseList(params.get('type')),
    os: parseList(params.get('os')),
    platform: parseList(params.get('platform')),
    genre: parseList(params.get('genre')),
    region: parseList(params.get('region')),
    priceMinCents: eurosToCents(params.get('min')),
    priceMaxCents: eurosToCents(params.get('max')),
    sort: isSortKey(sort) ? sort : DEFAULT_SORT,
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

/** Filters -> URL. Defaults are omitted so the default Store URL is just /store. */
export function toSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  for (const key of FACET_KEYS) {
    if (filters[key].length > 0) params.set(key, filters[key].join(','))
  }
  if (filters.priceMinCents !== null) params.set('min', centsToEuros(filters.priceMinCents))
  if (filters.priceMaxCents !== null) params.set('max', centsToEuros(filters.priceMaxCents))
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))

  return params
}

/** The filters that narrow the result set, i.e. everything except sorting and paging. */
function appendNarrowing(params: URLSearchParams, filters: CatalogFilters): void {
  if (filters.q) params.set('q', filters.q)
  for (const key of FACET_KEYS) {
    if (filters[key].length > 0) params.set(key, filters[key].join(','))
  }
  if (filters.priceMinCents !== null) params.set('price_min', String(filters.priceMinCents))
  if (filters.priceMaxCents !== null) params.set('price_max', String(filters.priceMaxCents))
}

/** Filters -> query string for GET /api/products. */
export function toProductsApiParams(filters: CatalogFilters, perPage: number = PER_PAGE): URLSearchParams {
  const params = new URLSearchParams()
  appendNarrowing(params, filters)
  params.set('sort', filters.sort)
  params.set('page', String(filters.page))
  params.set('per_page', String(perPage))
  return params
}

/** Filters -> query string for GET /api/filters (no sort or page: they don't change the counts). */
export function toFacetsApiParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  appendNarrowing(params, filters)
  return params
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.q !== '' ||
    FACET_KEYS.some((key) => filters[key].length > 0) ||
    filters.priceMinCents !== null ||
    filters.priceMaxCents !== null
  )
}
