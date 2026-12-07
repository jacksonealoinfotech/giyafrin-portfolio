import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { projectsApi } from '@/features/example/api/projects.api';
import type {
  CreateProjectPayload,
  ProjectQueryParams,
} from '@/features/example/types/project.types';
import { notify } from '@/services/notification.service';

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectQueryParams) => [...projectKeys.lists(), params] as const,
  metrics: () => [...projectKeys.all, 'metrics'] as const,
};

export function useProjectsQuery(params: ProjectQueryParams) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => projectsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useProjectMetricsQuery() {
  return useQuery({
    queryKey: projectKeys.metrics(),
    queryFn: () => projectsApi.getMetrics(),
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectsApi.create(payload),
    onSuccess: (created) => {
      notify.success(`Project "${created.name}" created`);
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => projectsApi.remove(projectId),
    onSuccess: () => {
      notify.success('Project removed');
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
