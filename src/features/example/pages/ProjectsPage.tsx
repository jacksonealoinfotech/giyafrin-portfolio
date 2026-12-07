import { Plus } from 'lucide-react';
import { useState } from 'react';

import { PageContainer, PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/Button';
import { PERMISSIONS } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';
import { CreateProjectModal } from '@/features/example/components/CreateProjectModal';
import { ProjectsTable } from '@/features/example/components/ProjectsTable';
import { usePermissions } from '@/hooks';

export function ProjectsPage() {
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.PROJECTS_WRITE);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <PageContainer>
      <PageHeader
        title="Projects"
        subtitle="Search, filter, create, and manage enterprise initiatives with paginated server state."
        breadcrumbs={[{ label: 'Dashboard', path: ROUTES.DASHBOARD }, { label: 'Projects' }]}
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

      <ProjectsTable
        onCreateClick={
          canCreate
            ? () => {
                setCreateOpen(true);
              }
            : undefined
        }
      />

      <CreateProjectModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
        }}
      />
    </PageContainer>
  );
}
