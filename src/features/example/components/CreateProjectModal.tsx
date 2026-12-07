import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { FormInput, FormSelect } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/OverlayAndDisplay';
import { useCreateProjectMutation } from '@/features/example/hooks/useProjects';
import {
  type CreateProjectFormValues,
  createProjectSchema,
} from '@/features/example/schemas/project.schema';
import type { ProjectPriority, ProjectStatus } from '@/features/example/types/project.types';
import type { SelectOption } from '@/types';

const STATUS_OPTIONS: SelectOption<ProjectStatus>[] = [
  { label: 'Planning', value: 'planning' },
  { label: 'Active', value: 'active' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
];

const PRIORITY_OPTIONS: SelectOption<ProjectPriority>[] = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Critical', value: 'critical' },
];

export interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateProjectModal({ open, onClose }: CreateProjectModalProps) {
  const createMutation = useCreateProjectMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      code: '',
      owner: '',
      status: 'active',
      priority: 'medium',
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (values: CreateProjectFormValues) => {
    await createMutation.mutateAsync(values);
    handleClose();
  };

  return (
    <Modal title="Create new project" open={open} onCancel={handleClose} footer={null} width={500}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
        <FormInput
          control={control}
          name="name"
          label="Project name"
          placeholder="e.g., Customer Telemetry Pipeline"
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            control={control}
            name="code"
            label="Project code"
            placeholder="e.g., CORE-105"
            hint="Uppercase letters, digits, hyphens"
            required
          />

          <FormInput
            control={control}
            name="owner"
            label="Project owner"
            placeholder="e.g., Alex Morgan"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormSelect
            control={control}
            name="status"
            label="Status"
            options={STATUS_OPTIONS}
            required
          />

          <FormSelect
            control={control}
            name="priority"
            label="Priority"
            options={PRIORITY_OPTIONS}
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={handleClose} disabled={createMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            htmlType="submit"
            loading={isSubmitting || createMutation.isPending}
          >
            Create project
          </Button>
        </div>
      </form>
    </Modal>
  );
}
