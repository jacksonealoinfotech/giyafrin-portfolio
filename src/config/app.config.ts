import { envConfig } from '@/config/env.config';

export const appConfig = {
  name: envConfig.VITE_APP_NAME,
  version: envConfig.VITE_APP_VERSION,
  environment: envConfig.VITE_APP_ENV,
  isDev: envConfig.VITE_APP_ENV === 'development',
  isProd: envConfig.VITE_APP_ENV === 'production',
  api: {
    baseUrl: envConfig.VITE_API_BASE_URL,
    timeoutMs: envConfig.VITE_API_TIMEOUT_MS,
    isMockEnabled: envConfig.VITE_ENABLE_MOCK_API,
  },
  auth: {
    strategy: envConfig.VITE_AUTH_STRATEGY,
    enableRegistration: envConfig.VITE_ENABLE_REGISTRATION,
  },
  features: {
    enableDevtools: envConfig.VITE_ENABLE_DEVTOOLS,
  },
} as const;
