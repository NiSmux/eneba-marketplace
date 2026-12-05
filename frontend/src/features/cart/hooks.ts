import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { fetchOffers } from '../product/api'
import { addToCart, clearCart, getSnapshot, removeFromCart, subscribe } from './cartStore'

export function useCart() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, () => [])
  return { ids, count: ids.length, has: (offerId: number) => ids.includes(offerId), add: addToCart, remove: removeFromCart, clear: clearCart }
}

/** Live offers (price + stock + product) for what is in the cart. */
export function useCartOffers(ids: number[]) {
  return useQuery({
    queryKey: ['cart-offers', ...ids],
    queryFn: ({ signal }) => fetchOffers(ids, signal),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
    // Prices and stock must be current when the visitor looks at their cart.
    staleTime: 0,
  })
}
