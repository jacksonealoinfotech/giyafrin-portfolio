import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Card } from '@/components/ui/Card';
import type { ActivityMetricPoint } from '@/features/example/types/project.types';

export interface ProjectMetricsChartProps {
  data: ActivityMetricPoint[];
  loading?: boolean;
}

export function ProjectMetricsChart({ data, loading }: ProjectMetricsChartProps) {
  return (
    <Card
      title="Deployment Velocity"
      extra={<span className="text-xs text-[var(--color-text-muted)]">Last 6 months</span>}
      loading={loading}
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="deploymentsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1677ff" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#1677ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="var(--color-text-muted)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
                borderRadius: '8px',
                color: 'var(--color-text-primary)',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="deployments"
              name="Deployments"
              stroke="#1677ff"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#deploymentsFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
