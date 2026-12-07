import { Progress, type TableColumnsType } from 'antd';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { DataTable } from '@/components/data-display/DataTable';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusTag, Tooltip } from '@/components/ui/OverlayAndDisplay';
import { Select } from '@/components/ui/Select';
import { PAGINATION_DEFAULTS, PERMISSIONS } from '@/constants/app.constants';
import { useDeleteProjectMutation, useProjectsQuery } from '@/features/example/hooks/useProjects';
import type {
  Project,
  ProjectPriority,
  ProjectStatus,
} from '@/features/example/types/project.types';
import { useDebounce, usePermissions } from '@/hooks';
import type { SelectOption } from '@/types';
import { formatDate, getSafeErrorMessage } from '@/utils';

const STATUS_FILTER_OPTIONS: SelectOption<ProjectStatus | 'all'>[] = [
  { label: 'All statuses', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Planning', value: 'planning' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
];

const STATUS_COLOR_MAP: Record<ProjectStatus, string> = {
  active: 'blue',
  planning: 'purple',
  paused: 'gold',
  completed: 'green',
};

const PRIORITY_COLOR_MAP: Record<ProjectPriority, string> = {
  low: 'default',
  medium: 'cyan',
  high: 'orange',
  critical: 'red',
};

export interface ProjectsTableProps {
  onCreateClick?: () => void;
}

export function ProjectsTable({ onCreateClick }: ProjectsTableProps) {
  const { hasPermission } = usePermissions();
  const canDelete = hasPermission(PERMISSIONS.PROJECTS_DELETE);

  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [page, setPage] = useState<number>(PAGINATION_DEFAULTS.PAGE);
  const [pageSize, setPageSize] = useState<number>(PAGINATION_DEFAULTS.PAGE_SIZE);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);

  const projectsQuery = useProjectsQuery({
    page,
    pageSize,
    search: debouncedSearch,
    status: statusFilter,
  });

  const deleteMutation = useDeleteProjectMutation();

  const handleConfirmDelete = async () => {
    if (!projectToDelete) {
      return;
    }
    await deleteMutation.mutateAsync(projectToDelete.id);
    setProjectToDelete(null);
  };

  const columns: TableColumnsType<Project> = [
    {
      title: 'Project',
      dataIndex: 'name',
      key: 'name',
      render: (_value, record) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{record.name}</p>
          <p className="font-mono text-xs text-[var(--color-text-muted)]">{record.code}</p>
        </div>
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      key: 'owner',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ProjectStatus) => (
        <StatusTag color={STATUS_COLOR_MAP[status]} className="capitalize">
          {status}
        </StatusTag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: ProjectPriority) => (
        <StatusTag color={PRIORITY_COLOR_MAP[priority]} className="capitalize">
          {priority}
        </StatusTag>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      width: 160,
      render: (progress: number) => (
        <Progress
          percent={progress}
          size="small"
          status={progress === 100 ? 'success' : 'active'}
        />
      ),
    },
    {
      title: 'Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (updatedAt: string) => (
        <span className="text-xs text-[var(--color-text-secondary)]">{formatDate(updatedAt)}</span>
      ),
    },
    ...(canDelete
      ? [
          {
            title: 'Actions',
            key: 'actions',
            align: 'right' as const,
            width: 84,
            render: (_value: unknown, record: Project) => (
              <Tooltip title="Delete project">
                <Button
                  variant="ghost"
                  size="small"
                  aria-label={`Delete ${record.name}`}
                  icon={<Trash2 className="h-4 w-4 text-[var(--color-error)]" aria-hidden="true" />}
                  onClick={() => {
                    setProjectToDelete(record);
                  }}
                />
              </Tooltip>
            ),
          },
        ]
      : []),
  ];

  const toolbar = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <Input
          allowClear
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPage(PAGINATION_DEFAULTS.PAGE);
          }}
          placeholder="Search name, code, or owner (type 'trigger-error' to test error state)"
          prefix={<Search className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
          className="sm:max-w-sm"
          aria-label="Search projects"
        />

        <Select<ProjectStatus | 'all'>
          value={statusFilter}
          onChange={(value) => {
            setStatusFilter(value);
            setPage(PAGINATION_DEFAULTS.PAGE);
          }}
          options={STATUS_FILTER_OPTIONS}
          className="sm:w-44"
          aria-label="Filter projects by status"
        />
      </div>

      {onCreateClick ? (
        <Button
          variant="primary"
          icon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={onCreateClick}
        >
          New Project
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      <DataTable<Project>
        rowKey="id"
        columns={columns}
        dataSource={projectsQuery.data?.items ?? []}
        pagination={projectsQuery.data?.pagination}
        onPageChange={(nextPage, nextPageSize) => {
          setPage(nextPage);
          setPageSize(nextPageSize);
        }}
        loading={projectsQuery.isLoading || projectsQuery.isFetching}
        isError={projectsQuery.isError}
        errorMessage={projectsQuery.isError ? getSafeErrorMessage(projectsQuery.error) : undefined}
        onRetry={() => {
          if (searchInput.toLowerCase() === 'trigger-error') {
            setSearchInput('');
          } else {
            void projectsQuery.refetch();
          }
        }}
        emptyTitle="No matching projects"
        emptyDescription="No projects match your current search or filter criteria."
        emptyAction={
          searchInput || statusFilter !== 'all' ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearchInput('');
                setStatusFilter('all');
                setPage(PAGINATION_DEFAULTS.PAGE);
              }}
            >
              Clear filters
            </Button>
          ) : undefined
        }
        toolbar={toolbar}
      />

      <ConfirmDialog
        open={Boolean(projectToDelete)}
        title="Delete project"
        description={
          <span>
            Are you sure you want to delete <strong>{projectToDelete?.name}</strong>? This action
            cannot be undone.
          </span>
        }
        confirmText="Delete"
        danger
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setProjectToDelete(null);
        }}
      />
    </>
  );
}
