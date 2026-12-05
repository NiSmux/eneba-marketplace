import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { fetchFacets, fetchProducts } from './api'
import { EMPTY_FILTERS, parseFilters, toSearchParams } from './params'
import type { CatalogFilters } from './types'

interface UpdateOptions {
  /** Replace the current history entry instead of adding one (used while typing, so Back isn't flooded). */
  replace?: boolean
}

/**
 * Filter state lives in the URL, not in useState:
 *  - links are shareable and refresh keeps your filters,
 *  - the Back button steps through filter changes,
 *  - every component reads the same state without prop drilling or a store.
 */
export function useCatalogFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  const update = useCallback(
    (patch: Partial<CatalogFilters>, options: UpdateOptions = {}) => {
      // The functional form reads the *latest* URL, so two quick clicks can't overwrite each other.
      setSearchParams(
        (current) => {
          const next = { ...parseFilters(current), ...patch }
          // Any change to the result set sends you back to page 1, unless the change IS the page.
          if (!('page' in patch)) next.page = 1
          return toSearchParams(next)
        },
        { replace: options.replace },
      )
    },
    [setSearchParams],
  )

  const clear = useCallback(() => {
    // Clearing keeps the sort the user picked: it is a preference, not a filter.
    setSearchParams((current) => toSearchParams({ ...EMPTY_FILTERS, sort: parseFilters(current).sort }))
  }, [setSearchParams])

  return { filters, update, clear }
}

/**
 * The product grid.
 *
 * queryKey: TanStack Query caches by key. The key is hashed (object key order doesn't matter),
 * so each distinct filter combination is its own cache entry; going back to a combination you
 * already visited is instant. Anything the queryFn depends on MUST be in the key.
 *
 * placeholderData: keepPreviousData: while the new key is loading, `data` keeps returning the
 * previous key's result (and `isPlaceholderData` is true). The grid stays on screen, dimmed,
 * instead of collapsing to a spinner on every checkbox click.
 *
 * `signal`: TanStack Query aborts the in-flight request when the key changes, so a slow old
 * response can never overwrite a newer one.
 */
export function useProducts(filters: CatalogFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: ({ signal }) => fetchProducts(filters, signal),
    placeholderData: keepPreviousData,
  })
}

/**
 * Sidebar options and counts. Sort and page are left out of the key on purpose: they don't
 * change the counts, so flipping pages or sorting doesn't refetch the sidebar.
 */
export function useFacets(filters: CatalogFilters) {
  const narrowing = {
    q: filters.q,
    type: filters.type,
    os: filters.os,
    platform: filters.platform,
    genre: filters.genre,
    region: filters.region,
    priceMinCents: filters.priceMinCents,
    priceMaxCents: filters.priceMaxCents,
  }

  return useQuery({
    queryKey: ['facets', narrowing],
    queryFn: ({ signal }) => fetchFacets({ ...EMPTY_FILTERS, ...narrowing }, signal),
    placeholderData: keepPreviousData,
  })
}
