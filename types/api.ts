/**
 * 公共 API 类型与常量
 * 仅保留通用类型，其余按模块放在 lib/api/* 中
 * 
 * 注意：API_ENDPOINTS 现在在 @/lib/api 中聚合导出
 */
export { API_BASE_URL } from '@/constants/api';

/** 通用 API 响应结构 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}

/** 错误响应结构 */
export interface ApiError {
  code: number;
  message: string;
  errors?: Record<string, string[]>;
}

/** 请求配置 */
export interface RequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
}

/** 分页参数 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
