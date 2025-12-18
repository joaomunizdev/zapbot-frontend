import type { PaginatedResponse } from "./types";

type PaginatedPayload<T> =
  | PaginatedResponse<T>
  | {
      items?: T[];
      results?: T[];
      data?: T[];
      total?: number;
      count?: number;
      page?: number;
      page_size?: number;
      size?: number;
      total_pages?: number;
      pages?: number;
    }
  | T[];

export function normalizePaginatedResponse<T>(payload: PaginatedPayload<T>): PaginatedResponse<T> {
  if (Array.isArray(payload)) {
    const length = payload.length || 1;
    return {
      items: payload,
      total: payload.length,
      page: 1,
      page_size: length,
      total_pages: 1
    };
  }

  const items = payload.items ?? payload.results ?? payload.data ?? [];
  const total = payload.total ?? payload.count ?? items.length;
  const pageSize = (payload.page_size ?? payload.size ?? items.length) || 1;
  const page = payload.page ?? 1;
  const totalPages = payload.total_pages ?? payload.pages ?? Math.max(1, Math.ceil(total / (pageSize || 1)));

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages
  };
}
