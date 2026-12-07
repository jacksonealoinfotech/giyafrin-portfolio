import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from 'antd';
import { Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { FormCheckbox, FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/constants/route.constants';
import { useLoginMutation } from '@/features/auth/hooks/useAuth';
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/auth.schemas';
import { getSafeErrorMessage } from '@/utils/error.utils';

interface LocationState {
  from?: {
    pathname: string;
  };
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLoginMutation();

  const fromPath = (location.state as LocationState | null)?.from?.pathname ?? ROUTES.DASHBOARD;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await loginMutation.mutateAsync(values);
      void navigate(fromPath, { replace: true });
    } catch {
      // Error state is rendered via loginMutation.error
    }
  };

  const fillDemoCredentials = () => {
    setValue('email', 'admin@enterprise.dev', { shouldValidate: true });
    setValue('password', 'Enterprise#2026', { shouldValidate: true });
  };

  const errorMessage = loginMutation.isError ? getSafeErrorMessage(loginMutation.error) : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Sign in to your workspace
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Enter your credentials to access the enterprise dashboard.
        </p>
      </div>

      {errorMessage ? <Alert type="error" showIcon title={errorMessage} className="mb-5" /> : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="email"
          type="email"
          label="Work email"
          placeholder="name@company.com"
          autoComplete="email"
          required
          prefix={<Mail className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <FormInput
          control={control}
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <div className="flex items-center justify-between gap-2">
          <FormCheckbox control={control} name="rememberMe">
            Keep me signed in
          </FormCheckbox>

          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-[var(--color-primary)] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isSubmitting || loginMutation.isPending}
        >
          Sign in
        </Button>
      </form>

      {appConfig.api.isMockEnabled ? (
        <div className="mt-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                Demo Mode Enabled
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Use mock credentials to explore the dashboard.
              </p>
            </div>
            <Button variant="outline" size="small" onClick={fillDemoCredentials}>
              Fill Demo
            </Button>
          </div>
        </div>
      ) : null}

      {appConfig.auth.enableRegistration ? (
        <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
          Don&apos;t have an account?{' '}
          <Link
            to={ROUTES.REGISTER}
            className="font-medium text-[var(--color-primary)] hover:underline"
          >
            Create account
          </Link>
        </p>
      ) : null}
    </div>
  );
}
