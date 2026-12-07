import { appConfig } from '@/config/app.config';
import type { TokenPair } from '@/types/auth.types';

/**
 * In-memory token manager.
 *
 * Security notes:
 * - Sensitive access/refresh tokens are NEVER persisted to localStorage or sessionStorage,
 *   which are readable by any XSS payload.
 * - When `VITE_AUTH_STRATEGY=cookie` (recommended), the backend manages HttpOnly, Secure,
 *   SameSite cookies automatically via `withCredentials: true`.
 * - When `VITE_AUTH_STRATEGY=bearer`, the short-lived access token lives strictly in JS memory
 *   and is silently rotated via an HttpOnly refresh cookie or re-authenticated on reload.
 */
class TokenService {
  private accessToken: string | null = null;
  private expiresAt: number | null = null;

  getStrategy(): 'cookie' | 'bearer' {
    return appConfig.auth.strategy;
  }

  getAccessToken(): string | null {
    if (this.expiresAt && Date.now() >= this.expiresAt) {
      this.clearTokens();
      return null;
    }
    return this.accessToken;
  }

  setTokens(tokens?: TokenPair): void {
    if (!tokens) {
      return;
    }
    this.accessToken = tokens.accessToken;
    this.expiresAt = tokens.expiresAt ?? null;
  }

  clearTokens(): void {
    this.accessToken = null;
    this.expiresAt = null;
  }
}

export const tokenService = new TokenService();
