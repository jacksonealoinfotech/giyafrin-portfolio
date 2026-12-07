import { MotionConfig } from 'motion/react';
import { type ReactNode, useEffect } from 'react';
import { Toaster } from 'sonner';

import { QueryProvider } from '@/app/providers/QueryProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { authApi } from '@/features/auth/api/auth.api';
import { registerSessionExpiredHandler } from '@/lib/axios';
import { queryClient } from '@/lib/query-client';
import { notify } from '@/services/notification.service';
import { useAuthStore } from '@/stores/auth.store';
import { resolveThemeMode, useThemeMode } from '@/stores/theme.store';

export interface AppProvidersProps {
  children: ReactNode;
}

function AuthSessionInitializer({ children }: { children: ReactNode }) {
  const setInitializing = useAuthStore((state) => state.setInitializing);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    const unregister = registerSessionExpiredHandler(() => {
      clearSession();
      queryClient.clear();
      notify.error('Your session has expired. Please sign in again.');
    });

    let active = true;

    async function initialize() {
      setInitializing();
      try {
        const user = await authApi.getCurrentUser();
        if (!active) {
          return;
        }
        if (user) {
          setSession({ user });
        } else {
          clearSession();
        }
      } catch {
        if (active) {
          clearSession();
        }
      }
    }

    void initialize();

    return () => {
      active = false;
      unregister();
    };
  }, [clearSession, setInitializing, setSession]);

  return <>{children}</>;
}

function ThemedToaster() {
  const mode = useThemeMode();
  const resolved = resolveThemeMode(mode);

  return <Toaster richColors position="top-right" theme={resolved} closeButton />;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <QueryProvider>
            <AuthSessionInitializer>{children}</AuthSessionInitializer>
            <ThemedToaster />
          </QueryProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
