import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/user';

const API_BASE = '/api/auth';

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function register(data: RegisterRequest): Promise<{ code: number; message: string; data: any }> {
  const response = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function getMe(token: string): Promise<{ code: number; message: string; data: User }> {
  const response = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}
