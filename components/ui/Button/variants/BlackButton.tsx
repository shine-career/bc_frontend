"use client";

import React from "react";
import { ButtonBase, ButtonBaseProps } from "../ButtonBase";

/**
 * 黑色按钮组件（基于 ButtonBase）
 */
export interface BlackButtonProps extends Omit<
  ButtonBaseProps,
  "variant" | "size"
> {}

/**
 * 黑色按钮组件
 *
 * 这是一个便捷组件，基于 ButtonBase 的 black 变体。
 */
export const BlackButton = React.forwardRef<HTMLDivElement, BlackButtonProps>(
  ({ children, className = "", ...props }, ref) => {
    return (
      <ButtonBase ref={ref} variant="black" className={className} {...props}>
        {children}
      </ButtonBase>
    );
  }
);

BlackButton.displayName = "BlackButton";

export default BlackButton;
