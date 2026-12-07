import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import type { Permission, UserRole } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import {
  hasRequiredPermissions,
  hasRequiredRole,
  useAuthStatus,
  useAuthUser,
} from '@/stores/auth.store';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requiredPermissions?: Permission[];
  children?: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  requiredPermissions,
  children,
}: ProtectedRouteProps) {
  const location = useLocation();
  const status = useAuthStatus();
  const user = useAuthUser();

  if (status === 'idle' || status === 'initializing') {
    return <LoadingSpinner fullScreen label="Verifying session..." />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  const authorized =
    hasRequiredRole(user, allowedRoles) && hasRequiredPermissions(user, requiredPermissions);

  if (!authorized) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
