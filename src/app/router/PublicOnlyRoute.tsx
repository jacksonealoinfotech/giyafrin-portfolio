import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { ROUTES } from '@/constants/route.constants';
import { useAuthStatus, useIsAuthenticated } from '@/stores/auth.store';

export interface PublicOnlyRouteProps {
  children?: ReactNode;
}

export function PublicOnlyRoute({ children }: PublicOnlyRouteProps) {
  const status = useAuthStatus();
  const isAuthenticated = useIsAuthenticated();

  if (status === 'idle' || status === 'initializing') {
    return <LoadingSpinner fullScreen label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
