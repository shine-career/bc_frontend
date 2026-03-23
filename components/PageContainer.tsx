"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type PageContainerVariant = "default" | "wide" | "narrow" | "full";
export type PageContainerPadding = "none" | "sm" | "md" | "lg";

interface PageContainerProps {
  /**
   * 容器变体
   * - default: max-w-7xl (1280px) - 标准内容页面
   * - wide: max-w-[1920px] - 全宽页面（游戏列表）
   * - narrow: max-w-6xl (1152px) - 窄页面（设置、帮助中心）
   * - full: 无最大宽度限制 - 特殊页面（install-app）
   */
  variant?: PageContainerVariant;
  /**
   * 内边距
   * - none: 无内边距
   * - sm: p-2 (8px)
   * - md: px-4 py-6 (16px 24px)
   * - lg: p-6 (24px)
   */
  padding?: PageContainerPadding;
  /**
   * 自定义 className
   */
  className?: string;
  /**
   * 子元素
   */
  children: React.ReactNode;
}

const variantClasses: Record<PageContainerVariant, string> = {
  default: "max-w-7xl",
  wide: "max-w-[1920px]",
  narrow: "max-w-6xl",
  full: "max-w-none",
};

const paddingClasses: Record<PageContainerPadding, string> = {
  none: "",
  sm: "p-2",
  md: "px-4 py-6",
  lg: "p-6",
};

/**
 * 统一的页面容器组件
 *
 * 提供统一的布局容器，包括最大宽度和内边距。
 * 所有页面应该使用此组件作为顶层容器。
 *
 * @example
 * ```tsx
 * // 标准内容页面
 * <PageContainer variant="default" padding="sm">
 *   <h1>Page Title</h1>
 *   <p>Content...</p>
 * </PageContainer>
 *
 * // 全宽游戏列表页面
 * <PageContainer variant="wide" padding="md">
 *   <GameGrid />
 * </PageContainer>
 * ```
 */
export default function PageContainer({
  variant = "default",
  padding = "sm",
  className,
  children,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "w-full mx-auto",
        variantClasses[variant],
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
