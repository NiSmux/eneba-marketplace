import { useQuery } from '@tanstack/react-query'
import { fetchBanners, fetchBestSellers, fetchDeals } from './api'

export const HOME_PRODUCT_LIMIT = 8

export const useBanners = () =>
  useQuery({ queryKey: ['home', 'banners'], queryFn: ({ signal }) => fetchBanners(signal) })

export const useBestSellers = () =>
  useQuery({ queryKey: ['home', 'best-sellers'], queryFn: ({ signal }) => fetchBestSellers(HOME_PRODUCT_LIMIT, signal) })

export const useDeals = () =>
  useQuery({ queryKey: ['home', 'deals'], queryFn: ({ signal }) => fetchDeals(HOME_PRODUCT_LIMIT, signal) })
