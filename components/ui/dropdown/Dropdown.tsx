"use client";

import React, { useState, useRef } from "react";
import {
  DropdownBase,
  DropdownBaseProps,
  DropdownOption,
} from "./DropdownBase";
import { useClickOutside } from "@/hooks";

/**
 * 下拉框组件的 Props（包含逻辑）
 */
export interface DropdownProps extends Omit<
  DropdownBaseProps,
  "isOpen" | "onTriggerClick" | "onOptionClick" | "dropdownRef" | "optionsRef"
> {
  /**
   * 值变化回调
   */
  onChange?: (value: string) => void;
}

/**
 * 下拉框组件（带逻辑）
 *
 * 这是带逻辑的下拉框组件，包含状态管理和点击外部关闭功能。
 * 如果需要纯UI组件，请使用 DropdownBase。
 */
export const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  (
    { options, value, onChange, placeholder, disabled = false, ...props },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useClickOutside(dropdownRef, {
      handler: () => setIsOpen(false),
      enabled: isOpen,
    });

    const handleTriggerClick = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    const handleOptionClick = (optionValue: string) => {
      onChange?.(optionValue);
      setIsOpen(false);
    };

    return (
      <DropdownBase
        ref={ref}
        options={options}
        value={value}
        placeholder={placeholder}
        isOpen={isOpen}
        disabled={disabled}
        onTriggerClick={handleTriggerClick}
        onOptionClick={handleOptionClick}
        dropdownRef={dropdownRef}
        {...props}
      />
    );
  }
);

Dropdown.displayName = "Dropdown";

export default Dropdown;
