import { toast } from 'sonner';

export const notify = {
  success(message: string, description?: string): void {
    toast.success(message, description ? { description } : undefined);
  },

  error(message: string, description?: string): void {
    toast.error(message, description ? { description } : undefined);
  },

  warning(message: string, description?: string): void {
    toast.warning(message, description ? { description } : undefined);
  },

  info(message: string, description?: string): void {
    toast.info(message, description ? { description } : undefined);
  },
};
