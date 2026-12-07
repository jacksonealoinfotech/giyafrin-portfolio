import { lazy } from 'react';

export const LazyHomePage = lazy(() =>
  import('@/features/example/pages/HomePage').then((m) => ({ default: m.HomePage })),
);

export const LazyLoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);

export const LazyRegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);

export const LazyForgotPasswordPage = lazy(() =>
  import('@/features/auth/pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);

export const LazyResetPasswordPage = lazy(() =>
  import('@/features/auth/pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
);

export const LazyDashboardOverviewPage = lazy(() =>
  import('@/features/example/pages/DashboardOverviewPage').then((m) => ({
    default: m.DashboardOverviewPage,
  })),
);

export const LazyProjectsPage = lazy(() =>
  import('@/features/example/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);

export const LazySettingsPage = lazy(() =>
  import('@/features/example/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

export const LazyForbiddenPage = lazy(() =>
  import('@/app/pages/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage })),
);

export const LazyNotFoundPage = lazy(() =>
  import('@/app/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
