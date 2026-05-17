import type { ProductImage, ProductSpec, ReviewListResponse, ReviewCreateRequest } from '../types/productDetail';

export async function getProductImages(productId: number): Promise<{ code: number; data: ProductImage[] }> {
  const response = await fetch(`/api/products/${productId}/images`);
  return response.json();
}

export async function getProductSpecs(productId: number): Promise<{ code: number; data: ProductSpec[] }> {
  const response = await fetch(`/api/products/${productId}/specs`);
  return response.json();
}

export async function getProductReviews(
  productId: number,
  page: number = 1,
  size: number = 10
): Promise<ReviewListResponse> {
  const response = await fetch(`/api/products/${productId}/reviews?page=${page}&size=${size}`);
  return response.json();
}

export async function postReview(
  productId: number,
  data: ReviewCreateRequest,
  token: string
): Promise<any> {
  const response = await fetch(`/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return response.json();
}
