"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * 按钮变体类型
 */
export type ButtonVariant =
  | "blue"
  | "black"
  | "red"
  | "green"
  | "blueOne"
  | "wallet"
  | "outline"
  | "default"
  | "primary"
  | "secondary"
  | "gradient"
  | "normal";

/**
 * 按钮尺寸类型
 */
export type ButtonSize = "sm" | "md" | "lg";

/**
 * 按钮基础组件的 Props（纯UI，无逻辑）
 */
export interface ButtonBaseProps {
  /**
   * 按钮内容
   */
  children: React.ReactNode;
  /**
   * 按钮变体
   */
  variant?: ButtonVariant;
  /**
   * 按钮尺寸
   */
  size?: ButtonSize;
  /**
   * 自定义 className
   */
  className?: string;
  /**
   * 自定义样式
   */
  style?: React.CSSProperties;
  /**
   * 是否禁用（仅样式，不包含逻辑）
   */
  disabled?: boolean;
  /**
   * 是否加载中（仅样式，不包含逻辑）
   */
  loading?: boolean;
  /**
   * 按钮类型
   */
  type?: "button" | "submit" | "reset";
  /**
   * 点击事件
   */
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

/**
 * 按钮样式配置
 */
const buttonVariants: Record<
  ButtonVariant,
  {
    base: string;
    edge?: string;
    width?: string;
  }
> = {
  // 原有 Button.tsx 的变体
  blue: {
    base: "bg-[linear-gradient(#0C60FF,#2C9FFA)] border border-[#55657E]",
    edge: "bg-[#003a8a]",
    width: "w-[146px]",
  },
  black: {
    base:
      "flex h-9 w-9 items-center justify-center rounded-lg border " +
      "border-white-4 bg-white-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] " +
      "backdrop-blur-[32px] hover:bg-white-8 transition-colors text-white",
  },
  red: {
    base: "bg-[linear-gradient(to_bottom,#F9476E_0%,#BD0139_24%)]",
    edge: "bg-[#61001d]",
    width: "w-[85px]",
  },
  green: {
    base: "bg-[linear-gradient(1turn,#31FF5E_0.8%,#1BB83D)]",
    edge: "bg-[#1BB83D80]",
    width: "w-[146px]",
  },
  blueOne: {
    base: "bg-[linear-gradient(#0C60FF,#2C9FFA)] border border-[#55657E]",
    edge: "bg-[#003a8a]",
    width: "w-[173px]",
  },
  wallet: {
    base: "bg-[linear-gradient(1turn,#0C60FF_0.8%,#2C9FFA)]",
    edge: "bg-[#003a8a]",
    width: "w-[146px]",
  },
  outline: {
    base: "bg-transparent border border-gray-600 text-gray-300 hover:bg-gray-700",
    width: "w-auto",
  },
  // 按钮变体（原 UnifiedButton 的变体已合并）
  default: {
    base: "h-9 bg-[var(--white-4)] border-b-[1px] border-[var(--ebony-clay)] border-t-[3px] border-[var(--white-29)] hover:bg-[var(--white-8)]",
  },
  primary: {
    base: "h-9 bg-[var(--dodger-blue)] text-white hover:bg-[var(--dodger-blue)]",
  },
  secondary: {
    base: "h-9 bg-[var(--white-8)] text-[var(--casper)] hover:bg-[var(--white-13)]",
  },
  gradient: {
    base: "h-9 bg-gradient-to-r from-[var(--navy-dark)] to-[var(--blue-500)] text-white hover:brightness-110",
  },
  normal: {
    base: "h-9 bg-transparent text-casper active:text-white hover:bg-ebony-clay hover:text-white font-bold",
  },
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 text-xs px-3",
  md: "h-9 text-sm px-4",
  lg: "h-11 text-base px-6",
};

/**
 * 按钮基础组件（纯UI，无状态管理）
 *
 * 这是一个纯展示组件，不包含任何业务逻辑。
 * 所有状态管理应该在使用该组件的上层组件中处理。
 */
export const ButtonBase = React.forwardRef<HTMLDivElement, ButtonBaseProps>(
  (
    {
      children,
      variant = "blue",
      size = "md",
      className = "",
      style,
      disabled = false,
      loading = false,
      type = "button",
      onClick,
      ...props
    },
    ref
  ) => {
    const variantConfig = buttonVariants[variant];
    const { base, edge, width } = variantConfig;

    // 禁用样式
    const disabledStyle = {
      pointerEvents: disabled ? ("none" as const) : ("auto" as const),
      opacity: disabled ? 0.5 : 1,
      ...style,
    };

    // 简单样式（无 edge，如 black, default, primary 等）
    if (!edge) {
      return (
        <div
          ref={ref}
          onClick={disabled || loading ? undefined : onClick}
          className={cn(
            "flex items-center justify-center transition-colors cursor-pointer rounded-lg",
            base,
            size !== "md" && buttonSizes[size],
            className
          )}
          style={disabledStyle}
          role="button"
          tabIndex={disabled ? -1 : 0}
          {...props}
        >
          {loading && (
            <span className="mr-2">
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </span>
          )}
          {children}
        </div>
      );
    }

    // Pushable 样式（有 edge，如 blue, red, green 等）
    const pushableClasses = cn(
      "pushable group relative border-none bg-transparent cursor-pointer",
      "outline-offset-1 focus:outline-none focus-visible:outline",
      disabled && "cursor-not-allowed",
      width,
      className
    );

    const edgeClasses = cn(
      "edge absolute translate-y-[3px] top-0 left-0 w-full h-full rounded-[8px]",
      edge
    );

    const frontClasses = cn(
      "front relative w-full h-full rounded-[8px]",
      "text-white font-bold flex items-center justify-center text-[12px]",
      "will-change-transform transform transition-transform",
      "duration-600 ease-bezier-1",
      !disabled &&
        !loading &&
        "group-hover:-translate-y-[3px] group-hover:duration-250 group-hover:ease-bezier-1.5",
      !disabled &&
        !loading &&
        "group-active:translate-y-[1px] group-active:duration-34",
      !disabled &&
        !loading &&
        "hover:shadow-[0_3px_16px_transparent,inset_0_4px_3px_var(--white-25)]",
      base
    );

    return (
      <div
        ref={ref}
        onClick={disabled || loading ? undefined : onClick}
        className={pushableClasses}
        style={disabledStyle}
        role="button"
        tabIndex={disabled ? -1 : 0}
        {...props}
      >
        <span className={edgeClasses}></span>
        <span className={frontClasses}>
          {loading && (
            <span className="mr-2">
              <svg
                className="animate-spin h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </span>
          )}
          {children}
        </span>
      </div>
    );
  }
);

ButtonBase.displayName = "ButtonBase";
