import type { Permission, UserRole } from '@/constants/app.constants';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  permissions: Permission[];
}

export interface TokenPair {
  accessToken: string;
  expiresAt?: number;
}

export interface AuthSession {
  user: AuthUser;
  tokens?: TokenPair;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}
