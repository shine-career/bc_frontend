"use client";

import React, { useState } from "react";
import { InputBase, InputBaseProps } from "./InputBase";
import { Search, X } from "lucide-react";

/**
 * 搜索输入框组件的 Props
 */
export interface SearchInputProps extends Omit<
  InputBaseProps,
  "type" | "rightIcon" | "leftIcon"
> {
  /**
   * 值变化回调
   */
  onValueChange?: (value: string) => void;
  /**
   * 清除回调
   */
  onClear?: () => void;
}

/**
 * 搜索输入框组件（基于 InputBase）
 *
 * 这是一个便捷组件，基于 InputBase，添加了搜索图标和清除功能。
 */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value: controlledValue,
      onValueChange,
      onClear,
      placeholder = "Search...",
      className = "",
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState("");
    const value =
      controlledValue !== undefined ? controlledValue : internalValue;
    const isControlled = controlledValue !== undefined;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (!isControlled) {
        setInternalValue(newValue);
      }
      onValueChange?.(newValue);
    };

    const handleClear = () => {
      if (!isControlled) {
        setInternalValue("");
      }
      onValueChange?.("");
      onClear?.();
    };

    const searchIcon = <Search className="w-5 h-5 text-gray-400" />;

    const clearIcon = value ? (
      <button
        type="button"
        onClick={handleClear}
        className="p-1 hover:bg-gray-700 rounded transition-colors"
        aria-label="Clear search"
      >
        <X className="w-4 h-4 text-gray-400" />
      </button>
    ) : null;

    return (
      <InputBase
        ref={ref}
        type="search"
        value={value}
        placeholder={placeholder}
        leftIcon={searchIcon}
        rightIcon={clearIcon}
        onChange={handleChange}
        className={className}
        {...props}
      />
    );
  }
);

SearchInput.displayName = "SearchInput";

export default SearchInput;
