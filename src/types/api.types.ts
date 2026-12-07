export type SortOrder = 'asc' | 'desc';

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface ApiResponse<TData> {
  data: TData;
  message?: string;
  meta?: Record<string, unknown>;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  pagination: PaginationMeta;
}

export type FieldErrorMap = Record<string, string[]>;

export interface ApiError extends Error {
  name: 'ApiError';
  status: number;
  code: string;
  fieldErrors?: FieldErrorMap;
  isNetworkError: boolean;
}
