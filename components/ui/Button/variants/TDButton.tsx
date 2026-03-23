"use client";

import React from "react";
import { ButtonBase, ButtonBaseProps } from "../ButtonBase";
import { Loader } from "lucide-react";

/**
 * TD按钮组件的 Props
 */
export interface TDButtonProps extends Omit<
  ButtonBaseProps,
  "variant" | "type"
> {
  /**
   * 按钮类型（red 或 blue）
   */
  type?: "red" | "blue";
}

/**
 * TD按钮组件（基于 ButtonBase）
 *
 * 这是一个便捷组件，基于 ButtonBase 的 red 或 blue 变体。
 * 支持 loading 状态显示。
 */
export const TDButton = React.forwardRef<HTMLDivElement, TDButtonProps>(
  (
    {
      children,
      type = "red",
      className = "",
      disabled = false,
      loading = false,
      onClick,
      ...props
    },
    ref
  ) => {
    const variant = type === "red" ? "red" : "blue";

    return (
      <ButtonBase
        ref={ref}
        variant={variant}
        disabled={disabled}
        loading={loading}
        onClick={onClick}
        className={className}
        {...props}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader className="animate-spin h-4 w-4" />
            {children}
          </span>
        ) : (
          children
        )}
      </ButtonBase>
    );
  }
);

TDButton.displayName = "TDButton";

export default TDButton;
