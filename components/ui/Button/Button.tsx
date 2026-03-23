"use client";

import React from "react";
import { ButtonBase, ButtonBaseProps } from "./ButtonBase";

/**
 * 按钮组件的 Props（包含逻辑）
 */
export interface ButtonProps extends Omit<
  ButtonBaseProps,
  "disabled" | "loading"
> {
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 是否加载中
   */
  loading?: boolean;
  /**
   * 点击事件处理函数
   */
  onClick?: () => void;
}

/**
 * 按钮组件（带逻辑）
 *
 * 这是带逻辑的按钮组件，包含禁用和加载状态的处理。
 * 如果需要纯UI组件，请使用 ButtonBase。
 */
export const Button = React.forwardRef<HTMLDivElement, ButtonProps>(
  (
    {
      children,
      variant = "blue",
      disabled = false,
      loading = false,
      onClick,
      ...props
    },
    ref
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled || loading) {
        e.preventDefault();
        return;
      }
      onClick?.();
    };

    return (
      <ButtonBase
        ref={ref}
        variant={variant}
        disabled={disabled}
        loading={loading}
        onClick={handleClick}
        {...props}
      >
        {children}
      </ButtonBase>
    );
  }
);

Button.displayName = "Button";

export default Button;
