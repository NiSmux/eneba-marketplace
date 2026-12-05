import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data counts as fresh for 30s: going back to a page you just left shows instantly
      // from the cache instead of flashing a spinner, then quietly revalidates after 30s.
      staleTime: 30_000,
      // One retry smooths over a blip (and a sleeping Render instance) without hammering a dead API.
      retry: 1,
      // Refetching every time the tab regains focus is noise for a catalog.
      refetchOnWindowFocus: false,
    },
  },
})
