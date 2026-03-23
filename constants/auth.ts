/**
 * 认证相关常量
 */

// 认证状态变更事件名称
export const AUTH_CHANGED_EVENT = "AUTH_CHANGED_EVENT" as const;

// LocalStorage 中必须保留的键（用于认证）
export const ESSENTIAL_LOCALSTORAGE_KEYS = ["auth_token"] as const;
