import { apiGet } from '../../lib/api'
import type { Banner, BestSeller, Deal } from './types'

// One endpoint per homepage block. Each is fetched (and can fail) independently.
export async function fetchBanners(signal?: AbortSignal): Promise<Banner[]> {
  return (await apiGet<{ data: Banner[] }>('/home/banners', undefined, signal)).data
}

export async function fetchBestSellers(limit: number, signal?: AbortSignal): Promise<BestSeller[]> {
  const params = new URLSearchParams({ limit: String(limit) })
  return (await apiGet<{ data: BestSeller[] }>('/home/best-sellers', params, signal)).data
}

export async function fetchDeals(limit: number, signal?: AbortSignal): Promise<Deal[]> {
  const params = new URLSearchParams({ limit: String(limit) })
  return (await apiGet<{ data: Deal[] }>('/home/deals', params, signal)).data
}
