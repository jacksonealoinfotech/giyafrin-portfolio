import { isAxiosError } from 'axios';

import { HTTP_STATUS } from '@/constants/api.constants';
import type { ApiError, FieldErrorMap } from '@/types/api.types';

interface BackendErrorPayload {
  message?: unknown;
  code?: unknown;
  errors?: unknown;
}

const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  [HTTP_STATUS.BAD_REQUEST]: 'The request could not be processed. Please review your input.',
  [HTTP_STATUS.UNAUTHORIZED]: 'Your session has expired. Please sign in again.',
  [HTTP_STATUS.FORBIDDEN]: 'You do not have permission to perform this action.',
  [HTTP_STATUS.NOT_FOUND]: 'The requested resource could not be found.',
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: 'Validation failed. Please check the highlighted fields.',
  [HTTP_STATUS.TOO_MANY_REQUESTS]: 'Too many requests. Please wait a moment and try again.',
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'A server error occurred. Please try again shortly.',
};

export class AppApiError extends Error implements ApiError {
  override readonly name = 'ApiError' as const;
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: FieldErrorMap;
  readonly isNetworkError: boolean;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: FieldErrorMap;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.isNetworkError = params.isNetworkError ?? false;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof AppApiError || (error instanceof Error && error.name === 'ApiError');
}

function parseFieldErrors(rawErrors: unknown): FieldErrorMap | undefined {
  if (typeof rawErrors !== 'object' || rawErrors === null || Array.isArray(rawErrors)) {
    return undefined;
  }

  const normalized: FieldErrorMap = {};
  for (const [key, value] of Object.entries(rawErrors)) {
    if (Array.isArray(value)) {
      const messages = value.filter((item): item is string => typeof item === 'string');
      if (messages.length > 0) {
        normalized[key] = messages;
      }
    } else if (typeof value === 'string') {
      normalized[key] = [value];
    }
  }

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function createApiError(params: {
  message: string;
  status: number;
  code: string;
  fieldErrors?: FieldErrorMap;
  isNetworkError?: boolean;
}): AppApiError {
  return new AppApiError(params);
}

/**
 * Converts unknown thrown errors (Axios, network, runtime) into a safe, normalized ApiError.
 * Avoids exposing internal stack traces or raw backend internals on 5xx errors.
 */
export function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (isAxiosError(error)) {
    if (!error.response) {
      const isTimeout = error.code === 'ECONNABORTED';
      return createApiError({
        message: isTimeout
          ? 'The request timed out. Please check your connection and retry.'
          : 'Unable to reach the server. Please verify your network connection.',
        status: 0,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    const status = error.response.status;
    const payload = (error.response.data ?? {}) as BackendErrorPayload;
    const isServerError = status >= 500;

    const rawMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
    const safeMessage = isServerError
      ? (DEFAULT_ERROR_MESSAGES[HTTP_STATUS.INTERNAL_SERVER_ERROR] ??
        'A server error occurred. Please try again shortly.')
      : rawMessage || DEFAULT_ERROR_MESSAGES[status] || 'An unexpected error occurred.';

    return createApiError({
      message: safeMessage,
      status,
      code: typeof payload.code === 'string' ? payload.code : `HTTP_${status}`,
      fieldErrors: parseFieldErrors(payload.errors),
      isNetworkError: false,
    });
  }

  if (error instanceof Error) {
    return createApiError({
      message: 'An unexpected application error occurred.',
      status: 0,
      code: 'UNKNOWN_ERROR',
      isNetworkError: false,
    });
  }

  return createApiError({
    message: 'An unexpected error occurred.',
    status: 0,
    code: 'UNKNOWN_ERROR',
    isNetworkError: false,
  });
}

export function getSafeErrorMessage(error: unknown): string {
  return normalizeApiError(error).message;
}
