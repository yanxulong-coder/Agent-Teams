export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductSpec {
  id: number;
  product_id: number;
  spec_name: string;
  spec_value: string;
  sort_order: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  username: string;
  rating: number;
  content: string;
  images?: string;
  created_at: string;
}

export interface ReviewCreateRequest {
  rating: number;
  content: string;
  images?: string;
}

export interface ReviewListResponse {
  code: number;
  message: string;
  data: {
    items: Review[];
    total: number;
    page: number;
    size: number;
  };
}
