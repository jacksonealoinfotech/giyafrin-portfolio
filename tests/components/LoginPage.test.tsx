import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { LoginPage } from '@/features/auth/pages/LoginPage';
import { useAuthStore } from '@/stores/auth.store';

import { renderWithProviders } from '../utils/render';

describe('LoginPage form validation', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('displays validation errors when submitting empty fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);

    expect(await screen.findByText(/email address is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('validates invalid email format', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    const emailInput = screen.getByLabelText(/work email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    await user.type(emailInput, 'not-an-email');
    await user.type(passwordInput, 'Secret123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
  });

  it('submits valid credentials and authenticates the user', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/work email/i), 'admin@enterprise.dev');
    await user.type(screen.getByLabelText(/password/i), 'Enterprise#2026');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().status).toBe('authenticated');
    });
  });
});
