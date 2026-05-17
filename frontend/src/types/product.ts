export interface Product {
  id: number
  name: string
  category: string
  price: number
  image_url: string | null
  description: string
}

export interface ProductDetail extends Product {
  stock: number
  created_at: string | null
}

export interface SearchParams {
  q?: string
  category?: string
  min_price?: number
  max_price?: number
  page?: number
  size?: number
}

export interface SearchResponse {
  code: number
  message: string
  data: {
    items: Product[]
    total: number
    page: number
    size: number
    total_pages: number
  }
}

export interface ProductDetailResponse {
  code: number
  message: string
  data: ProductDetail
}
