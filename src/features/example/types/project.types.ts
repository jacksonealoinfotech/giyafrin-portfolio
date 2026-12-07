import type { PaginationParams } from '@/types';

export type ProjectStatus = 'active' | 'planning' | 'paused' | 'completed';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Project {
  id: string;
  name: string;
  code: string;
  owner: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  updatedAt: string;
}

export interface ProjectQueryParams extends PaginationParams {
  status?: ProjectStatus | 'all';
}

export interface CreateProjectPayload {
  name: string;
  code: string;
  owner: string;
  status: ProjectStatus;
  priority: ProjectPriority;
}

export interface ActivityMetricPoint {
  month: string;
  deployments: number;
  incidents: number;
}

export interface ProjectMetrics {
  totalProjects: number;
  activeProjects: number;
  completionRate: number;
  avgVelocity: string;
  activitySeries: ActivityMetricPoint[];
}
