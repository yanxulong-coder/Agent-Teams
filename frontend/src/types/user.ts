export interface User {
  id: number;
  username: string;
  role: 'super_admin' | 'sub_admin' | 'user';
  email?: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email?: string;
  phone?: string;
}

export interface AuthResponse {
  code: number;
  message: string;
  data: {
    token: string;
    user: User;
  } | null;
}
