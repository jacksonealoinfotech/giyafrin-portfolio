import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { PERMISSIONS, USER_ROLES } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { useAuthStore } from '@/stores/auth.store';

import { renderWithProviders } from '../utils/render';

describe('ProtectedRoute behavior', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  function renderRoutes(initialRoute: string) {
    return renderWithProviders(
      <Routes>
        <Route path={ROUTES.LOGIN} element={<div>Login Screen</div>} />
        <Route path={ROUTES.FORBIDDEN} element={<div>Forbidden Screen</div>} />
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute requiredPermissions={[PERMISSIONS.DASHBOARD_VIEW]}>
              <div>Protected Dashboard</div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-only"
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
              <div>Admin Console</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      { initialEntries: [initialRoute] },
    );
  }

  it('redirects unauthenticated users to login', () => {
    renderRoutes(ROUTES.DASHBOARD);
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('redirects authenticated users lacking required role to 403', () => {
    useAuthStore.getState().setSession({
      user: {
        id: 'usr_1',
        email: 'member@enterprise.dev',
        fullName: 'Standard Member',
        role: USER_ROLES.USER,
        permissions: [PERMISSIONS.DASHBOARD_VIEW],
      },
    });

    renderRoutes('/admin-only');
    expect(screen.getByText('Forbidden Screen')).toBeInTheDocument();
  });

  it('renders protected content for authorized users', () => {
    useAuthStore.getState().setSession({
      user: {
        id: 'usr_2',
        email: 'admin@enterprise.dev',
        fullName: 'Admin User',
        role: USER_ROLES.ADMIN,
        permissions: [PERMISSIONS.DASHBOARD_VIEW],
      },
    });

    renderRoutes(ROUTES.DASHBOARD);
    expect(screen.getByText('Protected Dashboard')).toBeInTheDocument();
  });
});
