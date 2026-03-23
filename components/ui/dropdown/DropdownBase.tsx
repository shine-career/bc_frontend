"use client";

import React from "react";
import { cn } from "@/lib/utils";
import ChevronDownIcon from "../icons/chevron-down";

/**
 * 下拉选项类型
 */
export interface DropdownOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

/**
 * 下拉框基础组件的 Props（纯UI，无状态管理）
 */
export interface DropdownBaseProps {
  /**
   * 选项列表
   */
  options: DropdownOption[];
  /**
   * 当前选中的值
   */
  value?: string;
  /**
   * 占位符
   */
  placeholder?: string;
  /**
   * 是否打开
   */
  isOpen: boolean;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 是否必填
   */
  required?: boolean;
  /**
   * 标签
   */
  label?: string;
  /**
   * 错误信息
   */
  error?: string;
  /**
   * 自定义 className（用于触发器）
   */
  className?: string;
  /**
   * 下拉框容器的 className
   */
  dropdownClassName?: string;
  /**
   * 选项容器的 className
   */
  optionsClassName?: string;
  /**
   * 触发器点击事件
   */
  onTriggerClick?: () => void;
  /**
   * 选项点击事件
   */
  onOptionClick?: (value: string) => void;
  /**
   * 下拉框引用
   */
  dropdownRef?: React.RefObject<HTMLDivElement>;
  /**
   * 选项列表引用
   */
  optionsRef?: React.RefObject<HTMLDivElement>;
}

/**
 * 下拉框基础组件（纯UI，无状态管理）
 *
 * 这是一个纯展示组件，不包含任何状态管理逻辑。
 * 所有状态管理应该在使用该组件的上层组件中处理。
 */
export const DropdownBase = React.forwardRef<HTMLDivElement, DropdownBaseProps>(
  (
    {
      options,
      value,
      placeholder,
      isOpen,
      disabled = false,
      required = false,
      label,
      error,
      className = "",
      dropdownClassName = "",
      optionsClassName = "",
      onTriggerClick,
      onOptionClick,
      dropdownRef,
      optionsRef,
      ...props
    },
    ref
  ) => {
    const selectedOption = options.find((option) => option.value === value);

    return (
      <div className={cn("w-full relative", className)} ref={ref} {...props}>
        {/* Label is now shown inside the trigger for DropdownSelect compatibility */}
        <div className="relative" ref={dropdownRef}>
          <div
            role="button"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            onClick={onTriggerClick}
            className={cn(
              "flex h-12 flex-col justify-center items-start gap-1 flex-1 rounded-lg bg-white-4 cursor-pointer transition-all duration-200 hover:bg-opacity-60",
              "px-3",
              disabled && "opacity-50 cursor-not-allowed",
              error && "border-red-500",
              className
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col justify-center items-start flex-1 min-w-0">
                {label && (
                  <div
                    className="text-[10px] font-normal leading-normal mb-1"
                    style={{
                      color: "#93ACD3",
                      fontFamily:
                        "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
                    }}
                  >
                    {label}
                  </div>
                )}
                <div
                  className={cn(
                    "text-sm font-bold leading-normal truncate w-full text-left",
                    selectedOption ? "text-white" : "text-gray-400"
                  )}
                  style={{
                    fontFamily:
                      "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
                  }}
                >
                  {selectedOption ? selectedOption.label : placeholder}
                </div>
              </div>
              <ChevronDownIcon
                className={cn(
                  "w-5 h-5 transition-transform duration-200 flex-shrink-0",
                  isOpen && "rotate-180",
                  "text-casper"
                )}
              />
            </div>
          </div>

          {isOpen && options.length > 0 && (
            <div
              ref={optionsRef}
              role="listbox"
              className={cn(
                "absolute top-full left-0 right-0 mt-1 rounded-lg border border-gray-600 shadow-lg z-50",
                "bg-[rgba(17,25,35,0.95)]",
                optionsClassName
              )}
            >
              {options.map((option) => (
                <div
                  key={option.value}
                  role="option"
                  aria-selected={option.value === value}
                  onClick={() => onOptionClick?.(option.value)}
                  className={cn(
                    "flex px-3 py-2 items-center gap-2 cursor-pointer hover:bg-gray-700 hover:bg-opacity-50 first:rounded-t-lg last:rounded-b-lg transition-colors",
                    option.value === value && "bg-blue-600/20"
                  )}
                >
                  {option.icon && (
                    <span className="flex-shrink-0">{option.icon}</span>
                  )}
                  <div className="flex flex-col justify-center items-start flex-1">
                    <div
                      className="text-sm font-bold leading-normal"
                      style={{
                        color: "#A7B5CA",
                        fontFamily:
                          "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
                      }}
                    >
                      {option.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

DropdownBase.displayName = "DropdownBase";
