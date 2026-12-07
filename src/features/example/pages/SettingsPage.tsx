import { PageContainer, PageHeader } from '@/components/layout';
import { Card } from '@/components/ui/Card';
import { StatusTag } from '@/components/ui/OverlayAndDisplay';
import { RadioGroup } from '@/components/ui/SelectionControls';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/constants/route.constants';
import { useAuthUser } from '@/stores/auth.store';
import { useThemeMode, useThemeStore } from '@/stores/theme.store';
import type { ThemeMode } from '@/types';

export function SettingsPage() {
  const user = useAuthUser();
  const themeMode = useThemeMode();
  const setThemeMode = useThemeStore((state) => state.setMode);

  return (
    <PageContainer maxWidth="xl">
      <PageHeader
        title="Workspace Settings"
        subtitle="Manage appearance preferences, session security posture, and account permissions."
        breadcrumbs={[{ label: 'Dashboard', path: ROUTES.DASHBOARD }, { label: 'Settings' }]}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Appearance">
          <p className="mb-4 text-sm text-[var(--color-text-secondary)]">
            Choose how the interface theme adapts across Ant Design and Tailwind tokens.
          </p>
          <RadioGroup
            value={themeMode}
            onChange={(event) => {
              setThemeMode(event.target.value as ThemeMode);
            }}
            optionType="button"
            buttonStyle="solid"
            options={[
              { label: 'Light', value: 'light' },
              { label: 'Dark', value: 'dark' },
              { label: 'System', value: 'system' },
            ]}
          />
        </Card>

        <Card title="Account & Security">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Signed in as</dt>
              <dd className="font-medium text-[var(--color-text-primary)]">{user?.fullName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Email</dt>
              <dd className="text-[var(--color-text-primary)]">{user?.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Role</dt>
              <dd>
                <StatusTag color="blue" className="capitalize">
                  {user?.role}
                </StatusTag>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-muted)]">Auth Strategy</dt>
              <dd className="font-mono text-xs uppercase text-[var(--color-text-primary)]">
                {appConfig.auth.strategy}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </PageContainer>
  );
}
