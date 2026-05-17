import type { SearchParams, SearchResponse } from '../types/product'

const BASE_URL = '/api'

export async function searchProducts(params: SearchParams): Promise<SearchResponse> {
  const query = new URLSearchParams()
  if (params.q) query.set('q', params.q)
  if (params.category) query.set('category', params.category)
  if (params.min_price !== undefined) query.set('min_price', String(params.min_price))
  if (params.max_price !== undefined) query.set('max_price', String(params.max_price))
  if (params.page !== undefined) query.set('page', String(params.page))
  if (params.size !== undefined) query.set('size', String(params.size))

  const url = `${BASE_URL}/products/search?${query.toString()}`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`)
  }

  return response.json()
}
