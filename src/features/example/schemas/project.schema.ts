import { z } from 'zod';

import { requiredStringSchema } from '@/validations/common.validations';

export const projectStatusSchema = z.enum(['active', 'planning', 'paused', 'completed']);
export const projectPrioritySchema = z.enum(['low', 'medium', 'high', 'critical']);

export const createProjectSchema = z.object({
  name: requiredStringSchema('Project name', 3, 80),
  code: z
    .string()
    .trim()
    .min(2, 'Project code must be at least 2 characters')
    .max(12, 'Project code must not exceed 12 characters')
    .regex(/^[A-Z0-9-]+$/, 'Use uppercase letters, numbers, or hyphens only (e.g., CORE-01)'),
  owner: requiredStringSchema('Owner name', 2, 60),
  status: projectStatusSchema,
  priority: projectPrioritySchema,
});

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
