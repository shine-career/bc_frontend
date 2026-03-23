/**
 * 语言选择器 Hook
 * 管理语言选择器的状态和逻辑
 *
 * 功能：
 * - 本地持久化：自动保存/读取语言选择到 localStorage
 * - 状态管理：管理打开/关闭、搜索、选中语言
 * - 事件处理：点击外部关闭、语言选择
 */

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Language, languages } from "@/components/ui/LanguageSelect";
import { useLocalStorage } from "usehooks-ts";
import { useClickOutside } from "./useClickOutside";

// localStorage 键名
const LANGUAGE_STORAGE_KEY = "selected_language";

interface UseLanguageSelectOptions {
  /**
   * 是否受控模式
   */
  isControlled?: boolean;
  /**
   * 受控模式下的打开状态
   */
  open?: boolean;
  /**
   * 关闭回调
   */
  onRequestClose?: () => void;
  /**
   * 初始选中的语言
   */
  initialValue?: Language | null;
  /**
   * 语言变化回调
   */
  onChange?: (lang: Language) => void;
  /**
   * 排除的区域 ref（如触发按钮）
   */
  excludeRef?: React.RefObject<HTMLElement>;
}

/**
 * 验证语言是否有效
 */
function isValidLanguage(lang: Language | null): lang is Language {
  if (!lang) return false;
  return languages.some((l) => l.code === lang.code);
}

/**
 * 语言选择器 Hook
 *
 * 功能：
 * 1. 管理打开/关闭状态
 * 2. 管理搜索查询
 * 3. 管理选中的语言（支持本地持久化）
 * 4. 处理点击外部关闭
 * 5. 过滤语言列表
 */
export function useLanguageSelect({
  isControlled = false,
  open,
  onRequestClose,
  initialValue,
  onChange,
  excludeRef,
}: UseLanguageSelectOptions) {
  // 使用 useLocalStorage hook 管理语言持久化
  // 优先从 localStorage 读取，如果不存在则使用 initialValue 或默认值
  const defaultLanguage = initialValue || languages[0]; // 默认中文
  const [storedLanguage, setStoredLanguage] = useLocalStorage<Language | null>(
    LANGUAGE_STORAGE_KEY,
    null
  );

  const [isOpenState, setIsOpenState] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // 初始化选中的语言：优先使用 localStorage 中的，其次使用 initialValue，最后使用默认值
  const getInitialLanguage = (): Language => {
    // 1. 验证并优先使用 localStorage 中的语言
    if (isValidLanguage(storedLanguage)) {
      return storedLanguage;
    }

    // 2. 使用传入的 initialValue
    if (initialValue && isValidLanguage(initialValue)) {
      return initialValue;
    }

    // 3. 使用默认值
    return defaultLanguage;
  };

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(() =>
    getInitialLanguage()
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 计算是否打开
  const isOpen = isControlled ? (open ?? false) : isOpenState;

  // 过滤语言列表
  const filteredLanguages = useMemo(
    () =>
      languages.filter((lang) =>
        lang.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [searchQuery]
  );

  // 处理点击外部关闭
  const handleClickOutside = useCallback(() => {
    if (isControlled) {
      onRequestClose?.();
    } else {
      setIsOpenState(false);
    }
  }, [isControlled, onRequestClose]);

  useClickOutside(dropdownRef, {
    handler: handleClickOutside,
    enabled: isOpen,
    excludeRefs: excludeRef ? [excludeRef] : [],
  });

  // 同步 localStorage 中的语言变化
  useEffect(() => {
    if (isValidLanguage(storedLanguage)) {
      setSelectedLanguage(storedLanguage);
    }
  }, [storedLanguage]);

  // 同步外部 value 变化
  useEffect(() => {
    if (initialValue && isValidLanguage(initialValue)) {
      setSelectedLanguage(initialValue);
      // 同步到 localStorage
      setStoredLanguage(initialValue);
    }
  }, [initialValue, setStoredLanguage]);

  // 处理语言选择
  const handleLanguageSelect = useCallback(
    (lang: Language) => {
      setSelectedLanguage(lang);
      // 保存到 localStorage（使用 useLocalStorage hook）
      setStoredLanguage(lang);
      // 调用外部 onChange 回调
      onChange?.(lang);
      setSearchQuery(""); // 清空搜索

      if (isControlled) {
        onRequestClose?.();
      } else {
        setIsOpenState(false);
      }
    },
    [isControlled, onChange, onRequestClose, setStoredLanguage]
  );

  // 处理搜索输入
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // 切换打开状态（非受控模式）
  const toggleOpen = useCallback(() => {
    if (!isControlled) {
      setIsOpenState((prev) => !prev);
    }
  }, [isControlled]);

  return {
    // 状态
    isOpen,
    searchQuery,
    selectedLanguage,
    filteredLanguages,
    // Refs
    dropdownRef,
    // 方法
    handleLanguageSelect,
    handleSearchChange,
    toggleOpen,
  };
}
