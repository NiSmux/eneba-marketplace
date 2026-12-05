import { apiGet } from '../../lib/api'
import type { CartOffer, ProductDetail } from './types'

export async function fetchProduct(slug: string, signal?: AbortSignal): Promise<ProductDetail> {
  const response = await apiGet<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`, undefined, signal)
  return response.data
}

/** Current price and stock for the given offer ids (used by the cart). */
export async function fetchOffers(ids: number[], signal?: AbortSignal): Promise<CartOffer[]> {
  const params = new URLSearchParams({ ids: ids.join(',') })
  const response = await apiGet<{ data: CartOffer[] }>('/offers', params, signal)
  return response.data
}
