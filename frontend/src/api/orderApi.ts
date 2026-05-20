const API_BASE = '/api/orders';
const STATS_API = '/api/statistics';

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

export interface OrderData {
  order_id: number;
  order_no: string;
  total_amount: number;
  status: string;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string | null;
  quantity: number;
  price: number;
}

export interface OrderDetail {
  id: number;
  order_no: string;
  total_amount: number;
  status: string;
  address: string;
  phone: string;
  remark: string | null;
  paid_at: string | null;
  created_at: string;
  items: OrderItem[];
}

export interface OrderStats {
  total_revenue: number;
  total_orders: number;
  daily_stats: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
}

export async function createOrder(data: {
  address: string;
  phone: string;
  remark?: string;
  cart_ids: number[];
}): Promise<{ code: number; message: string; data: OrderData | null }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getOrders(): Promise<{ code: number; message: string; data: OrderDetail[] }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/list`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

export async function payOrder(orderId: number): Promise<{ code: number; message: string; data: any }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/${orderId}/pay`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

export async function cancelOrder(orderId: number): Promise<{ code: number; message: string; data: any }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/${orderId}/cancel`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  return res.json();
}

export async function getOrderStats(): Promise<{ code: number; message: string; data: OrderStats }> {
  const token = getToken();
  const res = await fetch(`${API_BASE}/stats`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    return { code: res.status, message: errBody.detail || `HTTP ${res.status}`, data: null as any };
  }
  return res.json();
}

export const getMonthlyStats = async () => {
  const token = getToken();
  const response = await fetch(`${STATS_API}/monthly`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    return { code: response.status, message: errBody.detail || `HTTP ${response.status}`, data: [] };
  }
  return response.json();
};

export const getYearlyStats = async () => {
  const token = getToken();
  const response = await fetch(`${STATS_API}/yearly`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    return { code: response.status, message: errBody.detail || `HTTP ${response.status}`, data: [] };
  }
  return response.json();
};

export const getProductPurchaseRate = async () => {
  const token = getToken();
  const response = await fetch(`${STATS_API}/product-purchase-rate`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    return { code: response.status, message: errBody.detail || `HTTP ${response.status}`, data: [] };
  }
  return response.json();
};

export const getRepurchaseRate = async () => {
  const token = getToken();
  const response = await fetch(`${STATS_API}/repurchase-rate`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    return { code: response.status, message: errBody.detail || `HTTP ${response.status}`, data: null };
  }
  return response.json();
};
