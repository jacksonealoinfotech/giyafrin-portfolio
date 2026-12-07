export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  PROJECTS: '/dashboard/projects',
  SETTINGS: '/dashboard/settings',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
