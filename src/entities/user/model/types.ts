export type UserRole = 'SYSTEM_ADMIN' | 'SITE_ADMIN' | 'USER';

export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  name: string;
  email: string;
  role?: UserRole;
}

export interface UpdateUserRequest {
  password?: string;
  name?: string;
  email?: string;
  role?: UserRole;
  active?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  name: string;
  role: UserRole;
}
