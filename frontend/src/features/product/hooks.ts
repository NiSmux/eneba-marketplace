import { useQuery } from '@tanstack/react-query'
import { fetchProduct } from './api'

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: ({ signal }) => fetchProduct(slug, signal),
    // A 404 will not fix itself on retry.
    retry: (count, error) => !(error instanceof Error && 'status' in error && error.status === 404) && count < 1,
  })
}
