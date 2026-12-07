import { Suspense } from 'react';
import { createBrowserRouter, Navigate, type RouteObject, RouterProvider } from 'react-router-dom';

import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { PublicOnlyRoute } from '@/app/router/PublicOnlyRoute';
import {
  LazyDashboardOverviewPage,
  LazyForbiddenPage,
  LazyForgotPasswordPage,
  LazyHomePage,
  LazyLoginPage,
  LazyNotFoundPage,
  LazyProjectsPage,
  LazyRegisterPage,
  LazyResetPasswordPage,
  LazySettingsPage,
} from '@/app/router/routes';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { PERMISSIONS } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { AuthLayout, DashboardLayout, MainLayout, MinimalLayout } from '@/layouts';

function withRouteBoundary(element: React.ReactNode) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner fullScreen label="Loading view..." />}>
        {element}
      </Suspense>
    </ErrorBoundary>
  );
}

function DashboardShell() {
  const logout = useLogout();
  return <DashboardLayout onLogout={logout} />;
}

const appRoutes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      {
        path: ROUTES.HOME,
        element: withRouteBoundary(<LazyHomePage />),
      },
    ],
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: withRouteBoundary(<LazyLoginPage />),
          },
          {
            path: ROUTES.REGISTER,
            element: withRouteBoundary(<LazyRegisterPage />),
          },
          {
            path: ROUTES.FORGOT_PASSWORD,
            element: withRouteBoundary(<LazyForgotPasswordPage />),
          },
          {
            path: ROUTES.RESET_PASSWORD,
            element: withRouteBoundary(<LazyResetPasswordPage />),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardShell />,
        children: [
          {
            path: ROUTES.DASHBOARD,
            element: withRouteBoundary(<LazyDashboardOverviewPage />),
          },
          {
            path: ROUTES.PROJECTS,
            element: (
              <ProtectedRoute requiredPermissions={[PERMISSIONS.PROJECTS_READ]}>
                {withRouteBoundary(<LazyProjectsPage />)}
              </ProtectedRoute>
            ),
          },
          {
            path: ROUTES.SETTINGS,
            element: (
              <ProtectedRoute requiredPermissions={[PERMISSIONS.SETTINGS_MANAGE]}>
                {withRouteBoundary(<LazySettingsPage />)}
              </ProtectedRoute>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <MinimalLayout />,
    children: [
      {
        path: ROUTES.FORBIDDEN,
        element: withRouteBoundary(<LazyForbiddenPage />),
      },
      {
        path: ROUTES.NOT_FOUND,
        element: withRouteBoundary(<LazyNotFoundPage />),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to={ROUTES.NOT_FOUND} replace />,
  },
];

const router = createBrowserRouter(appRoutes);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
