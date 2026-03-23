/**
 * Utility functions for localStorage management
 *
 * 使用 ts-localstorage 库提供类型安全的 localStorage 操作
 * 注意：对于 React 组件中的 localStorage 操作，请直接使用 usehooks-ts 的 useLocalStorage hook
 */

import { LocalStorage, LocalKey } from "ts-localstorage";

import { ESSENTIAL_LOCALSTORAGE_KEYS } from "@/constants/auth";

/**
 * 类型安全的 localStorage 操作工具函数
 * 基于 ts-localstorage 库，提供统一的错误处理和类型安全
 */

/**
 * 安全地从 localStorage 读取字符串数据
 * @param key 存储键名
 * @param defaultValue 默认值（如果读取失败或不存在）
 * @returns 读取的数据或默认值
 */
export function getLocalStorageItem(
  key: string,
  defaultValue: string | null = null
): string | null {
  if (typeof window === "undefined") return defaultValue;

  try {
    const localKey = new LocalKey(key, defaultValue || "");
    const value = LocalStorage.getItem(localKey);
    return value !== null && value !== undefined ? String(value) : defaultValue;
  } catch (error) {
    console.error(`Failed to read from localStorage (key: ${key}):`, error);
    return defaultValue;
  }
}

/**
 * 安全地保存字符串数据到 localStorage
 * @param key 存储键名
 * @param value 要保存的值
 * @returns 是否保存成功
 */
export function setLocalStorageItem(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;

  try {
    const localKey = new LocalKey(key, "");
    LocalStorage.setItem(localKey, value);
    return true;
  } catch (error) {
    console.error(`Failed to save to localStorage (key: ${key}):`, error);
    return false;
  }
}

/**
 * 安全地从 localStorage 删除数据
 * @param key 存储键名
 * @returns 是否删除成功
 */
export function removeLocalStorageItem(key: string): boolean {
  if (typeof window === "undefined") return false;

  try {
    const localKey = new LocalKey(key, "");
    LocalStorage.removeItem(localKey);
    return true;
  } catch (error) {
    console.error(`Failed to remove from localStorage (key: ${key}):`, error);
    return false;
  }
}

/**
 * 检查 localStorage 中是否存在指定的键
 * @param key 存储键名
 * @returns 是否存在
 */
export function hasLocalStorageItem(key: string): boolean {
  if (typeof window === "undefined") return false;

  try {
    const localKey = new LocalKey(key, "");
    return LocalStorage.getItem(localKey) !== null;
  } catch (error) {
    console.error(`Failed to check localStorage (key: ${key}):`, error);
    return false;
  }
}

/**
 * Clean up localStorage by removing all non-essential keys
 * Only keeps auth_token for authentication purposes
 *
 * @example
 * cleanupLocalStorage(); // Removes all keys except auth_token
 */
export const cleanupLocalStorage = (): void => {
  if (typeof window === "undefined") return;

  try {
    const allKeys = Object.keys(localStorage);
    const keysToRemove = allKeys.filter(
      (key) => !(ESSENTIAL_LOCALSTORAGE_KEYS as readonly string[]).includes(key)
    );

    keysToRemove.forEach((key) => {
      const localKey = new LocalKey(key, "");
      LocalStorage.removeItem(localKey);
    });
  } catch (error) {
    console.error("Error during localStorage cleanup:", error);
  }
};

// Currency selection preferences
const HIDE_ZERO_BALANCE_KEY = "currency_hide_zero_balance";
const SHOW_FIAT_BALANCE_KEY = "currency_show_fiat_balance";
const SELECTED_FIAT_CURRENCY_KEY = "currency_selected_fiat";

export function getHideZeroBalance(): boolean {
  const value = getLocalStorageItem(HIDE_ZERO_BALANCE_KEY);
  return value === "true";
}

export function setHideZeroBalance(hide: boolean): void {
  setLocalStorageItem(HIDE_ZERO_BALANCE_KEY, hide.toString());
}

export function getShowFiatBalance(): boolean {
  const value = getLocalStorageItem(SHOW_FIAT_BALANCE_KEY);
  return value === "true";
}

export function setShowFiatBalance(show: boolean): void {
  setLocalStorageItem(SHOW_FIAT_BALANCE_KEY, show.toString());
}

export function getSelectedFiatCurrency(): string {
  return getLocalStorageItem(SELECTED_FIAT_CURRENCY_KEY) || "NONE";
}

export function setSelectedFiatCurrency(currency: string): void {
  setLocalStorageItem(SELECTED_FIAT_CURRENCY_KEY, currency);
}

// Display currency for the header balance item
const SELECTED_DISPLAY_CURRENCY_KEY = "currency_selected_display";

export function getSelectedDisplayCurrency(): string {
  return getLocalStorageItem(SELECTED_DISPLAY_CURRENCY_KEY) || "USDT";
}

export function setSelectedDisplayCurrency(currency: string): void {
  setLocalStorageItem(SELECTED_DISPLAY_CURRENCY_KEY, currency);
}
