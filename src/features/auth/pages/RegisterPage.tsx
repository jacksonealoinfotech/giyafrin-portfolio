import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from 'antd';
import { Lock, Mail, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';

import { FormInput } from '@/components/forms';
import { Button } from '@/components/ui/Button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/constants/route.constants';
import { useRegisterMutation } from '@/features/auth/hooks/useAuth';
import { type RegisterFormValues, registerSchema } from '@/features/auth/schemas/auth.schemas';
import { getSafeErrorMessage } from '@/utils/error.utils';

export function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (!appConfig.auth.enableRegistration) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Registration disabled
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          New workspace registrations are managed by your organization administrator.
        </p>
        <Link to={ROUTES.LOGIN} className="inline-block">
          <Button variant="primary">Back to sign in</Button>
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation.mutateAsync({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      void navigate(ROUTES.DASHBOARD, { replace: true });
    } catch {
      // Handled via registerMutation.error
    }
  };

  const errorMessage = registerMutation.isError
    ? getSafeErrorMessage(registerMutation.error)
    : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Create an account
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Start building on the enterprise starter foundation.
        </p>
      </div>

      {errorMessage ? <Alert type="error" showIcon title={errorMessage} className="mb-5" /> : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormInput
          control={control}
          name="fullName"
          label="Full name"
          placeholder="Alex Morgan"
          autoComplete="name"
          required
          prefix={<User className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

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
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          hint="Include uppercase, lowercase, and at least one number."
          required
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <FormInput
          control={control}
          name="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          prefix={<Lock className="h-4 w-4 text-[var(--color-text-muted)]" aria-hidden="true" />}
        />

        <Button
          variant="primary"
          htmlType="submit"
          size="large"
          block
          loading={isSubmitting || registerMutation.isPending}
        >
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-medium text-[var(--color-primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
