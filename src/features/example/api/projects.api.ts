import { appConfig } from '@/config/app.config';
import { API_ENDPOINTS, HTTP_STATUS } from '@/constants/api.constants';
import { PAGINATION_DEFAULTS } from '@/constants/app.constants';
import type {
  CreateProjectPayload,
  Project,
  ProjectMetrics,
  ProjectQueryParams,
} from '@/features/example/types/project.types';
import { apiClient } from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types';
import { createApiError } from '@/utils/error.utils';

const INITIAL_MOCK_PROJECTS: Project[] = [
  {
    id: 'prj_01',
    name: 'Identity & SSO Gateway',
    code: 'AUTH-101',
    owner: 'Alex Morgan',
    status: 'active',
    priority: 'critical',
    progress: 84,
    updatedAt: '2026-12-01T14:20:00Z',
  },
  {
    id: 'prj_02',
    name: 'Design System Token Pipeline',
    code: 'UI-204',
    owner: 'Priya Nair',
    status: 'active',
    priority: 'high',
    progress: 72,
    updatedAt: '2026-11-30T11:10:00Z',
  },
  {
    id: 'prj_03',
    name: 'Billing Ledger Reconciliation',
    code: 'FIN-088',
    owner: 'Marcus Vance',
    status: 'planning',
    priority: 'high',
    progress: 25,
    updatedAt: '2026-11-28T09:45:00Z',
  },
  {
    id: 'prj_04',
    name: 'Telemetry Stream Processor',
    code: 'OBS-312',
    owner: 'Elena Rostova',
    status: 'completed',
    priority: 'medium',
    progress: 100,
    updatedAt: '2026-11-24T17:30:00Z',
  },
  {
    id: 'prj_05',
    name: 'Partner Webhook Delivery Engine',
    code: 'API-140',
    owner: 'David Chen',
    status: 'active',
    priority: 'high',
    progress: 63,
    updatedAt: '2026-11-22T15:05:00Z',
  },
  {
    id: 'prj_06',
    name: 'Compliance Audit Exporter',
    code: 'SEC-054',
    owner: 'Sofia Alvarez',
    status: 'paused',
    priority: 'medium',
    progress: 45,
    updatedAt: '2026-11-18T10:15:00Z',
  },
  {
    id: 'prj_07',
    name: 'Multi-Region Edge Cache',
    code: 'INF-402',
    owner: 'Liam OConnor',
    status: 'active',
    priority: 'critical',
    progress: 91,
    updatedAt: '2026-12-02T08:00:00Z',
  },
  {
    id: 'prj_08',
    name: 'Customer Onboarding Portal',
    code: 'WEB-118',
    owner: 'Hannah Kim',
    status: 'completed',
    priority: 'medium',
    progress: 100,
    updatedAt: '2026-11-15T13:50:00Z',
  },
  {
    id: 'prj_09',
    name: 'Role Policy Evaluator',
    code: 'SEC-211',
    owner: 'Alex Morgan',
    status: 'active',
    priority: 'high',
    progress: 58,
    updatedAt: '2026-11-29T16:40:00Z',
  },
  {
    id: 'prj_10',
    name: 'Automated E2E Test Matrix',
    code: 'QA-076',
    owner: 'Noah Patel',
    status: 'planning',
    priority: 'low',
    progress: 15,
    updatedAt: '2026-11-20T12:00:00Z',
  },
  {
    id: 'prj_11',
    name: 'Search Indexing Service',
    code: 'DATA-305',
    owner: 'Maya Lin',
    status: 'active',
    priority: 'medium',
    progress: 79,
    updatedAt: '2026-11-27T18:25:00Z',
  },
  {
    id: 'prj_12',
    name: 'Usage Metering Aggregator',
    code: 'FIN-129',
    owner: 'Marcus Vance',
    status: 'completed',
    priority: 'high',
    progress: 100,
    updatedAt: '2026-11-12T09:05:00Z',
  },
];

let mockProjectsStore: Project[] = [...INITIAL_MOCK_PROJECTS];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const projectsApi = {
  async list(params: ProjectQueryParams): Promise<PaginatedResponse<Project>> {
    if (appConfig.api.isMockEnabled) {
      await delay(280);

      if (params.search?.toLowerCase() === 'trigger-error') {
        throw createApiError({
          message: 'Simulated API error: unable to fetch projects right now.',
          status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
          code: 'SIMULATED_ERROR',
        });
      }

      const page = params.page ?? PAGINATION_DEFAULTS.PAGE;
      const pageSize = params.pageSize ?? PAGINATION_DEFAULTS.PAGE_SIZE;
      const searchTerm = params.search?.trim().toLowerCase() ?? '';
      const statusFilter = params.status ?? 'all';

      const filtered = mockProjectsStore.filter((project) => {
        const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
        const matchesSearch =
          searchTerm.length === 0 ||
          project.name.toLowerCase().includes(searchTerm) ||
          project.code.toLowerCase().includes(searchTerm) ||
          project.owner.toLowerCase().includes(searchTerm);

        return matchesStatus && matchesSearch;
      });

      const totalItems = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
      const startIndex = (page - 1) * pageSize;
      const items = filtered.slice(startIndex, startIndex + pageSize);

      return {
        items,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages,
        },
      };
    }

    const response = await apiClient.get<ApiResponse<PaginatedResponse<Project>>>(
      API_ENDPOINTS.PROJECTS.LIST,
      { params },
    );
    return response.data.data;
  },

  async getMetrics(): Promise<ProjectMetrics> {
    if (appConfig.api.isMockEnabled) {
      await delay(220);

      const totalProjects = mockProjectsStore.length;
      const activeProjects = mockProjectsStore.filter((p) => p.status === 'active').length;
      const completedCount = mockProjectsStore.filter((p) => p.status === 'completed').length;
      const completionRate =
        totalProjects > 0 ? Math.round((completedCount / totalProjects) * 100) : 0;

      return {
        totalProjects,
        activeProjects,
        completionRate,
        avgVelocity: '99.4%',
        activitySeries: [
          { month: 'Jul', deployments: 38, incidents: 2 },
          { month: 'Aug', deployments: 45, incidents: 1 },
          { month: 'Sep', deployments: 52, incidents: 3 },
          { month: 'Oct', deployments: 61, incidents: 1 },
          { month: 'Nov', deployments: 74, incidents: 0 },
          { month: 'Dec', deployments: 82, incidents: 1 },
        ],
      };
    }

    const response = await apiClient.get<ApiResponse<ProjectMetrics>>(
      API_ENDPOINTS.PROJECTS.METRICS,
    );
    return response.data.data;
  },

  async create(payload: CreateProjectPayload): Promise<Project> {
    if (appConfig.api.isMockEnabled) {
      await delay(300);
      const newProject: Project = {
        id: `prj_${Date.now()}`,
        ...payload,
        progress: payload.status === 'completed' ? 100 : payload.status === 'planning' ? 10 : 35,
        updatedAt: new Date().toISOString(),
      };
      mockProjectsStore = [newProject, ...mockProjectsStore];
      return newProject;
    }

    const response = await apiClient.post<ApiResponse<Project>>(
      API_ENDPOINTS.PROJECTS.LIST,
      payload,
    );
    return response.data.data;
  },

  async remove(projectId: string): Promise<void> {
    if (appConfig.api.isMockEnabled) {
      await delay(250);
      mockProjectsStore = mockProjectsStore.filter((p) => p.id !== projectId);
      return;
    }

    await apiClient.delete(API_ENDPOINTS.PROJECTS.BY_ID(projectId));
  },
};
