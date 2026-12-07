import { Activity, CheckCircle2, FolderKanban, Gauge, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { StatCard } from '@/components/data-display/StatCard';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageContainer, PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PERMISSIONS } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { CreateProjectModal } from '@/features/example/components/CreateProjectModal';
import { ProjectMetricsChart } from '@/features/example/components/ProjectMetricsChart';
import { ProjectsTable } from '@/features/example/components/ProjectsTable';
import { useProjectMetricsQuery } from '@/features/example/hooks/useProjects';
import { usePermissions } from '@/hooks';
import { useAuthUser } from '@/stores/auth.store';
import { getSafeErrorMessage } from '@/utils/error.utils';

export function DashboardOverviewPage() {
  const user = useAuthUser();
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.PROJECTS_WRITE);
  const [createOpen, setCreateOpen] = useState(false);

  const metricsQuery = useProjectMetricsQuery();
  const metrics = metricsQuery.data;

  return (
    <PageContainer>
      <PageHeader
        title={`Welcome back, ${user?.fullName ?? 'Team'}`}
        subtitle="Monitor platform delivery metrics, active initiatives, and workspace health."
        breadcrumbs={[{ label: 'Dashboard' }]}
        actions={
          canCreate ? (
            <Button
              variant="primary"
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setCreateOpen(true);
              }}
            >
              New Project
            </Button>
          ) : null
        }
      />

      {metricsQuery.isError ? (
        <ErrorState
          title="Unable to load dashboard metrics"
          description={getSafeErrorMessage(metricsQuery.error)}
          onRetry={() => void metricsQuery.refetch()}
          className="mb-6"
        />
      ) : (
        <>
          <section
            aria-label="Key metrics"
            className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              title="Total Projects"
              value={metrics?.totalProjects ?? '—'}
              icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
              trend={{ value: '+12%', isPositive: true }}
              subtitle="vs last month"
            />
            <StatCard
              title="Active Initiatives"
              value={metrics?.activeProjects ?? '—'}
              icon={<Activity className="h-5 w-5" aria-hidden="true" />}
              trend={{ value: '+3', isPositive: true }}
              subtitle="in delivery"
            />
            <StatCard
              title="Completion Rate"
              value={metrics ? `${metrics.completionRate}%` : '—'}
              icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
              trend={{ value: '+4.2%', isPositive: true }}
              subtitle="quarter to date"
            />
            <StatCard
              title="SLO Reliability"
              value={metrics?.avgVelocity ?? '—'}
              icon={<Gauge className="h-5 w-5" aria-hidden="true" />}
              trend={{ value: '0.1%', isPositive: true }}
              subtitle="30-day uptime"
            />
          </section>

          <section
            aria-label="Activity overview"
            className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3"
          >
            <div className="lg:col-span-2">
              <ProjectMetricsChart
                data={metrics?.activitySeries ?? []}
                loading={metricsQuery.isLoading}
              />
            </div>

            <Card title="Architecture Highlights" className="h-full">
              <ul className="space-y-3 text-sm text-[var(--color-text-secondary)]">
                <li className="flex items-start justify-between border-b border-[var(--color-border)] pb-2">
                  <span>Server State</span>
                  <span className="font-medium text-[var(--color-text-primary)]">
                    TanStack Query
                  </span>
                </li>
                <li className="flex items-start justify-between border-b border-[var(--color-border)] pb-2">
                  <span>Client State</span>
                  <span className="font-medium text-[var(--color-text-primary)]">Zustand</span>
                </li>
                <li className="flex items-start justify-between border-b border-[var(--color-border)] pb-2">
                  <span>Form Validation</span>
                  <span className="font-medium text-[var(--color-text-primary)]">RHF + Zod</span>
                </li>
                <li className="flex items-start justify-between">
                  <span>UI System</span>
                  <span className="font-medium text-[var(--color-text-primary)]">
                    AntD + Tailwind
                  </span>
                </li>
              </ul>

              <div className="mt-5">
                <Link to={ROUTES.PROJECTS}>
                  <Button variant="outline" block>
                    View Full Project Directory
                  </Button>
                </Link>
              </div>
            </Card>
          </section>
        </>
      )}

      <section aria-label="Projects overview">
        <ProjectsTable
          onCreateClick={
            canCreate
              ? () => {
                  setCreateOpen(true);
                }
              : undefined
          }
        />
      </section>

      <CreateProjectModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
        }}
      />
    </PageContainer>
  );
}
