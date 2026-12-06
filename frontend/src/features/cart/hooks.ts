import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { fetchOffers } from '../product/api'
import { acknowledgePrice, addToCart, clearCart, getSnapshot, removeFromCart, setQuantity, subscribe } from './cartStore'

export function useCart() {
  const lines = useSyncExternalStore(subscribe, getSnapshot, () => [])
  return {
    lines,
    /** Total number of keys (sum of quantities): what the header badge shows. */
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    has: (offerId: number) => lines.some((line) => line.offerId === offerId),
    quantityOf: (offerId: number) => lines.find((line) => line.offerId === offerId)?.quantity ?? 0,
    add: addToCart,
    setQuantity,
    acknowledgePrice,
    remove: removeFromCart,
    clear: clearCart,
  }
}

/**
 * Live offers (price + stock + product) for what is in the cart. Fetched fresh every time the cart or
 * checkout opens, because what localStorage remembers may be days old.
 */
export function useCartOffers(offerIds: number[]) {
  return useQuery({
    queryKey: ['cart-offers', ...offerIds],
    queryFn: ({ signal }) => fetchOffers(offerIds, signal),
    enabled: offerIds.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnMount: 'always',
  })
}
