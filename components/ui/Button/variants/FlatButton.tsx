"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { ButtonBase, ButtonBaseProps } from "../ButtonBase";

/**
 * 扁平按钮组件的 Props
 */
export interface FlatButtonProps extends Omit<ButtonBaseProps, "variant"> {}

/**
 * 扁平按钮组件（基于 ButtonBase）
 *
 * 这是一个便捷组件，基于 ButtonBase 的 blue 变体。
 */
export const FlatButton = React.forwardRef<HTMLDivElement, FlatButtonProps>(
  ({ children, className = "", ...props }, ref) => {
    return (
      <ButtonBase
        ref={ref}
        variant="blue"
        className={cn("rounded-[0.5rem]", className)}
        {...props}
      >
        {children}
      </ButtonBase>
    );
  }
);

FlatButton.displayName = "FlatButton";

export default FlatButton;
