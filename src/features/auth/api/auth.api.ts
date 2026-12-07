import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { APP_STORAGE_KEYS, PERMISSIONS, USER_ROLES } from '@/constants/app.constants';
import { apiClient } from '@/lib/axios';
import type {
  ApiResponse,
  AuthSession,
  AuthUser,
  ForgotPasswordPayload,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
} from '@/types';
import { createApiError } from '@/utils/error.utils';
import { storage } from '@/utils/storage.utils';

const MOCK_DEMO_USER: AuthUser = {
  id: 'usr_demo_01',
  email: 'admin@enterprise.dev',
  fullName: 'Alex Morgan',
  role: USER_ROLES.ADMIN,
  permissions: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROJECTS_READ,
    PERMISSIONS.PROJECTS_WRITE,
    PERMISSIONS.PROJECTS_DELETE,
    PERMISSIONS.SETTINGS_MANAGE,
  ],
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (appConfig.api.isMockEnabled) {
      await delay(450);
      if (credentials.password === 'wrong-password') {
        throw createApiError({
          message: 'Invalid email or password.',
          status: HTTP_STATUS.UNAUTHORIZED,
          code: 'INVALID_CREDENTIALS',
        });
      }
      storage.set(APP_STORAGE_KEYS.AUTH_SESSION_FLAG, true);
      return {
        user: {
          ...MOCK_DEMO_USER,
          email: credentials.email,
        },
        tokens:
          appConfig.auth.strategy === 'bearer'
            ? {
                accessToken: 'mock-in-memory-access-token',
                expiresAt: Date.now() + 15 * 60 * 1000,
              }
            : undefined,
      };
    }

    const response = await apiClient.post<ApiResponse<AuthSession>>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials,
    );
    return response.data.data;
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    if (appConfig.api.isMockEnabled) {
      await delay(500);
      storage.set(APP_STORAGE_KEYS.AUTH_SESSION_FLAG, true);
      return {
        user: {
          ...MOCK_DEMO_USER,
          id: `usr_${Date.now()}`,
          fullName: payload.fullName,
          email: payload.email,
          role: USER_ROLES.MANAGER,
        },
      };
    }

    const response = await apiClient.post<ApiResponse<AuthSession>>(
      API_ENDPOINTS.AUTH.REGISTER,
      payload,
    );
    return response.data.data;
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    if (appConfig.api.isMockEnabled) {
      await delay(150);
      const hasSession = storage.get<boolean>(APP_STORAGE_KEYS.AUTH_SESSION_FLAG, false);
      return hasSession ? MOCK_DEMO_USER : null;
    }

    try {
      const response = await apiClient.get<ApiResponse<AuthUser>>(API_ENDPOINTS.AUTH.ME);
      return response.data.data;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    if (appConfig.api.isMockEnabled) {
      await delay(150);
      storage.remove(APP_STORAGE_KEYS.AUTH_SESSION_FLAG);
      return;
    }

    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    if (appConfig.api.isMockEnabled) {
      await delay(400);
      return;
    }

    await apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    if (appConfig.api.isMockEnabled) {
      await delay(400);
      return;
    }

    await apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload);
  },
};
