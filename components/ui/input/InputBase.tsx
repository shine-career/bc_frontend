"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * 输入框基础组件的 Props（纯UI，无状态管理）
 */
export interface InputBaseProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  /**
   * 输入框类型
   */
  type?: "text" | "email" | "password" | "number" | "tel" | "search";
  /**
   * 占位符
   */
  placeholder?: string;
  /**
   * 值
   */
  value?: string;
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
   * 左侧图标
   */
  leftIcon?: React.ReactNode;
  /**
   * 右侧图标
   */
  rightIcon?: React.ReactNode;
  /**
   * 自定义 className
   */
  className?: string;
  /**
   * 输入框容器的 className
   */
  containerClassName?: string;
}

/**
 * 输入框基础组件（纯UI，无状态管理）
 *
 * 这是一个纯展示组件，不包含任何状态管理逻辑。
 * 所有状态管理应该在使用该组件的上层组件中处理。
 */
export const InputBase = React.forwardRef<HTMLInputElement, InputBaseProps>(
  (
    {
      type = "text",
      placeholder,
      value,
      disabled = false,
      required = false,
      label,
      error,
      leftIcon,
      rightIcon,
      className = "",
      containerClassName = "",
      ...props
    },
    ref
  ) => {
    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label className="block text-sm font-medium text-gray-200 mb-2">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            placeholder={placeholder}
            value={value}
            disabled={disabled}
            required={required}
            className={cn(
              "w-full px-4 py-3 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.1)] rounded-lg",
              "text-white placeholder-gray-400",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
              "transition-all duration-200",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-red-500 focus:ring-red-500",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

InputBase.displayName = "InputBase";
