import type { PaginationMeta } from '../dto/api-response.dto';

export interface ListResponse<T = any> {
  items: T[];
  meta: PaginationMeta;
}

export function createListResponse<T>(items: T[], meta: Partial<PaginationMeta> = {}): ListResponse<T> {
  return {
    items,
    meta: {
      total: meta.total ?? items.length,
      page: meta.page,
      limit: meta.limit,
      totalPages: meta.totalPages,
    },
  };
}
