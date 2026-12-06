import { useMutation, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { getToken, subscribeToken } from '../../lib/authToken'
import { queryClient } from '../../lib/queryClient'
import { checkout, fetchOrder, fetchOrders } from './api'
import type { CheckoutInput } from './types'

// Orders belong to one user: the token is part of the key so a different account never sees a cached list.
function useTokenKey() {
  return useSyncExternalStore(subscribeToken, getToken, () => null)
}

export function useOrders() {
  const token = useTokenKey()
  return useQuery({
    queryKey: ['orders', token],
    queryFn: ({ signal }) => fetchOrders(signal),
    enabled: token !== null,
    staleTime: 0,
  })
}

export function useOrder(id: string) {
  const token = useTokenKey()
  return useQuery({
    queryKey: ['orders', token, id],
    queryFn: ({ signal }) => fetchOrder(id, signal),
    enabled: token !== null,
  })
}

export function useCheckout() {
  return useMutation({
    mutationFn: ({ input, idempotencyKey }: { input: CheckoutInput; idempotencyKey: string }) => checkout(input, idempotencyKey),
    onSuccess: (order) => {
      // Seed the detail page so the confirmation appears instantly, and refresh the history list.
      const token = getToken()
      queryClient.setQueryData(['orders', token, String(order.id)], order)
      void queryClient.invalidateQueries({ queryKey: ['orders', token], exact: true })
    },
  })
}
