export interface PaginationMeta {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: {
    data?: T;
    meta?: PaginationMeta;
  };
  timestamp: string;
  requestId?: string;
}
