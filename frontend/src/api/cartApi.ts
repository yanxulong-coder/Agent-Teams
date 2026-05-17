// frontend/src/api/cartApi.ts
import type { CartResponse, AddCartResponse } from '../types/cart'

const BASE_URL = '/api'

function getSessionId(): string {
  let sid = localStorage.getItem('session_id')
  if (!sid) {
    sid = crypto.randomUUID()
    localStorage.setItem('session_id', sid)
  }
  return sid
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('auth_token')
  if (token) {
    return { 'Authorization': `Bearer ${token}` }
  }
  return { 'X-Session-Id': getSessionId() }
}

export async function addToCart(productId: number, quantity: number = 1): Promise<AddCartResponse> {
  const response = await fetch(`${BASE_URL}/cart/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ product_id: productId, quantity }),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function getCart(): Promise<CartResponse> {
  const response = await fetch(`${BASE_URL}/cart`, {
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function updateCartItem(cartId: number, quantity: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/cart/update`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ cart_id: cartId, quantity }),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
}

export async function removeCartItem(cartId: number): Promise<void> {
  const response = await fetch(`${BASE_URL}/cart/remove?cart_id=${cartId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
}

export async function getProductDetail(productId: number) {
  const response = await fetch(`${BASE_URL}/products/${productId}`)
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}
