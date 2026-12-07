import {
  type AxiosError,
  type AxiosInstance,
  create as createAxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';

import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { tokenService } from '@/services/token.service';
import type { ApiResponse, TokenPair } from '@/types';
import { normalizeApiError } from '@/utils/error.utils';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  hasRetried?: boolean;
}

type SessionExpiredCallback = () => void;

let onSessionExpiredCallback: SessionExpiredCallback | null = null;

export function registerSessionExpiredHandler(callback: SessionExpiredCallback): () => void {
  onSessionExpiredCallback = callback;
  return () => {
    if (onSessionExpiredCallback === callback) {
      onSessionExpiredCallback = null;
    }
  };
}

interface RefreshQueueItem {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}

let isRefreshing = false;
let failedRequestQueue: RefreshQueueItem[] = [];

function processRefreshQueue(error: unknown, token: string | null = null): void {
  for (const item of failedRequestQueue) {
    if (error) {
      item.reject(error);
    } else {
      item.resolve(token);
    }
  }
  failedRequestQueue = [];
}

/**
 * Isolated refresh client without interceptors to prevent infinite 401 loops.
 */
const refreshClient = createAxiosInstance({
  baseURL: appConfig.api.baseUrl,
  timeout: appConfig.api.timeoutMs,
  withCredentials: appConfig.auth.strategy === 'cookie',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

async function refreshAuthToken(): Promise<string | null> {
  const response = await refreshClient.post<ApiResponse<TokenPair | undefined>>(
    API_ENDPOINTS.AUTH.REFRESH,
  );
  const tokens = response.data.data;
  if (tokens?.accessToken) {
    tokenService.setTokens(tokens);
    return tokens.accessToken;
  }
  return null;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  return (
    url.includes(API_ENDPOINTS.AUTH.LOGIN) ||
    url.includes(API_ENDPOINTS.AUTH.REFRESH) ||
    url.includes(API_ENDPOINTS.AUTH.REGISTER)
  );
}

export const apiClient: AxiosInstance = createAxiosInstance({
  baseURL: appConfig.api.baseUrl,
  timeout: appConfig.api.timeoutMs,
  withCredentials: appConfig.auth.strategy === 'cookie',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => {
    throw normalizeApiError(error);
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      status === HTTP_STATUS.UNAUTHORIZED &&
      originalRequest &&
      !originalRequest.hasRetried &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      if (isRefreshing) {
        try {
          const newToken = await new Promise<string | null>((resolve, reject) => {
            failedRequestQueue.push({ resolve, reject });
          });
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return await apiClient(originalRequest);
        } catch (queueError: unknown) {
          throw normalizeApiError(queueError);
        }
      }

      originalRequest.hasRetried = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAuthToken();
        processRefreshQueue(null, newToken);
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return await apiClient(originalRequest);
      } catch (refreshError) {
        processRefreshQueue(refreshError, null);
        tokenService.clearTokens();
        onSessionExpiredCallback?.();
        throw normalizeApiError(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    throw normalizeApiError(error);
  },
);
