import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchProducts } from '../catalog/api'
import { EMPTY_FILTERS } from '../catalog/params'

/** Shorter terms match too much to be useful as suggestions. */
export const SUGGESTION_MIN_CHARS = 2
export const SUGGESTION_LIMIT = 6

/**
 * Suggestions are just the first few results of the normal catalog search, so the dropdown and the
 * results page can never disagree about what matches or how it is ranked (typo tolerance included).
 *
 * keepPreviousData: while the next term is loading, the dropdown keeps showing the previous
 * suggestions (dimmed) instead of flickering empty on every keystroke.
 */
export function useSuggestions(term: string) {
  const q = term.trim()

  return useQuery({
    queryKey: ['suggestions', q],
    queryFn: ({ signal }) => fetchProducts({ ...EMPTY_FILTERS, q }, signal, SUGGESTION_LIMIT),
    enabled: q.length >= SUGGESTION_MIN_CHARS,
    placeholderData: keepPreviousData,
  })
}
