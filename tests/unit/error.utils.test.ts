import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { createApiError, isApiError, normalizeApiError } from '@/utils/error.utils';

describe('error.utils', () => {
  it('returns existing ApiError untouched', () => {
    const original = createApiError({
      message: 'Bad input',
      status: 400,
      code: 'BAD_INPUT',
    });

    expect(isApiError(original)).toBe(true);
    expect(normalizeApiError(original)).toBe(original);
  });

  it('normalizes Axios 500 error without exposing internal backend message', () => {
    const axiosError = new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 500,
      statusText: 'Internal Server Error',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { message: 'SQL syntax error near SELECT * FROM users' },
    });

    const normalized = normalizeApiError(axiosError);

    expect(normalized.status).toBe(500);
    expect(normalized.message).not.toContain('SQL');
    expect(normalized.isNetworkError).toBe(false);
  });

  it('normalizes Axios 422 validation errors with fieldErrors', () => {
    const axiosError = new AxiosError('Unprocessable', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        errors: {
          email: ['Email is already taken'],
        },
      },
    });

    const normalized = normalizeApiError(axiosError);

    expect(normalized.status).toBe(422);
    expect(normalized.code).toBe('VALIDATION_ERROR');
    expect(normalized.fieldErrors).toEqual({ email: ['Email is already taken'] });
  });

  it('normalizes network errors safely', () => {
    const networkError = new AxiosError('Network Error', 'ERR_NETWORK');
    const normalized = normalizeApiError(networkError);

    expect(normalized.isNetworkError).toBe(true);
    expect(normalized.status).toBe(0);
    expect(normalized.code).toBe('NETWORK_ERROR');
  });
});
