// frontend/src/api/adminApi.ts

const BASE_URL = '/api/admin'

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('auth_token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

// ============ 子管理员管理API ============

export async function getSubAdmins() {
  const response = await fetch(`${BASE_URL}/sub-admins`, {
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function createSubAdmin(data: {
  username: string
  password: string
  email?: string
  phone?: string
}) {
  const response = await fetch(`${BASE_URL}/sub-admins`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function updateSubAdmin(id: number, data: {
  password?: string
  email?: string
  phone?: string
  is_active?: boolean
}) {
  const response = await fetch(`${BASE_URL}/sub-admins/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function deleteSubAdmin(id: number) {
  const response = await fetch(`${BASE_URL}/sub-admins/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

// ============ 商品管理API ============

export async function getAdminProducts(params?: {
  q?: string
  category?: string
  page?: number
  size?: number
}) {
  const searchParams = new URLSearchParams()
  if (params?.q) searchParams.append('q', params.q)
  if (params?.category) searchParams.append('category', params.category)
  if (params?.page) searchParams.append('page', params.page.toString())
  if (params?.size) searchParams.append('size', params.size.toString())

  const response = await fetch(`${BASE_URL}/products?${searchParams}`, {
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function createProduct(data: {
  name: string
  category: string
  price: number
  description?: string
  stock?: number
}) {
  const response = await fetch(`${BASE_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function updateProduct(id: number, data: {
  name?: string
  category?: string
  price?: number
  description?: string
  stock?: number
}) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function deleteProduct(id: number) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function addProductImage(productId: number, data: {
  image_url: string
  is_primary?: boolean
}) {
  const response = await fetch(`${BASE_URL}/products/${productId}/images`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function deleteProductImage(productId: number, imageId: number) {
  const response = await fetch(`${BASE_URL}/products/${productId}/images/${imageId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function addProductSpec(productId: number, data: {
  spec_name: string
  spec_value: string
}) {
  const response = await fetch(`${BASE_URL}/products/${productId}/specs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function updateProductSpec(productId: number, specId: number, data: {
  spec_name?: string
  spec_value?: string
}) {
  const response = await fetch(`${BASE_URL}/products/${productId}/specs/${specId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function deleteProductSpec(productId: number, specId: number) {
  const response = await fetch(`${BASE_URL}/products/${productId}/specs/${specId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function getProductImages(productId: number) {
  const response = await fetch(`${BASE_URL}/products/${productId}/images`, {
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function getProductSpecs(productId: number) {
  const response = await fetch(`${BASE_URL}/products/${productId}/specs`, {
    headers: getAuthHeaders(),
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}

export async function uploadProductImage(productId: number, file: File, isPrimary: boolean = false) {
  const formData = new FormData()
  formData.append('file', file)

  const token = localStorage.getItem('auth_token')
  const response = await fetch(`${BASE_URL}/products/${productId}/upload-image?is_primary=${isPrimary}`, {
    method: 'POST',
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    body: formData,
  })
  if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
  return response.json()
}
