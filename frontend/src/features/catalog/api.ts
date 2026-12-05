import { apiGet } from '../../lib/api'
import { toFacetsApiParams, toProductsApiParams } from './params'
import type { CatalogFilters, Facets, FacetsResponse, ProductsResponse } from './types'

export function fetchProducts(
  filters: CatalogFilters,
  signal?: AbortSignal,
  perPage?: number,
): Promise<ProductsResponse> {
  return apiGet<ProductsResponse>('/products', toProductsApiParams(filters, perPage), signal)
}

export async function fetchFacets(filters: CatalogFilters, signal?: AbortSignal): Promise<Facets> {
  const response = await apiGet<FacetsResponse>('/filters', toFacetsApiParams(filters), signal)
  return response.data
}
