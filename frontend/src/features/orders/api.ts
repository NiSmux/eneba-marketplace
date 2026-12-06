import { apiGet, apiPost } from '../../lib/api'
import type { CheckoutInput, Order } from './types'

export async function checkout(input: CheckoutInput, idempotencyKey: string): Promise<Order> {
  const response = await apiPost<{ data: Order }>('/checkout', input, { headers: { 'Idempotency-Key': idempotencyKey } })
  return response.data
}

export async function fetchOrders(signal?: AbortSignal): Promise<Order[]> {
  return (await apiGet<{ data: Order[] }>('/orders', undefined, signal)).data
}

export async function fetchOrder(id: string, signal?: AbortSignal): Promise<Order> {
  return (await apiGet<{ data: Order }>(`/orders/${encodeURIComponent(id)}`, undefined, signal)).data
}
