/**
 * HTTP 相关常量
 */

// Axios 请求超时时间（毫秒）
export const HTTP_TIMEOUT = 10000; // 10 seconds

// 重定向冷却时间（毫秒）- 防止重定向循环
export const REDIRECT_COOLDOWN = 2000; // 2 seconds

// 跳过自动重定向的端点列表
export const SKIP_REDIRECT_ENDPOINTS = [
  "/set-withdrawal-password",
  "/api/v1/usersauth/me",
  "/api/v1/users/auth/google",
  "/api/v1/users/auth/google/callback",
  "/api/v1/users/auth/logout",
  "/api/v1/users/signin",
  "/api/v1/users/signup",
] as const;

// HTTP 请求头常量
export const HTTP_HEADERS = {
  CONTENT_TYPE_JSON: "application/json",
  CONTENT_TYPE_JSON_UTF8: "application/json; charset=utf-8",
} as const;
