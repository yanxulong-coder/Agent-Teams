export interface CartItem {
  cart_id: number
  product_id: number
  product_name: string
  price: number
  quantity: number
  subtotal: number
  image_url: string | null
}

export interface CartData {
  items: CartItem[]
  total_price: number
  total_quantity: number
}

export interface CartResponse {
  code: number
  message: string
  data: CartData
}

export interface AddCartResponse {
  code: number
  message: string
  data: CartItem
}
