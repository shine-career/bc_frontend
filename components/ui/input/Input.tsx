"use client";

import React from "react";
import { InputBase, InputBaseProps } from "./InputBase";

/**
 * 输入框组件的 Props（包含逻辑）
 */
export interface InputProps extends InputBaseProps {
  /**
   * 值变化回调
   */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/**
 * 输入框组件（带逻辑）
 *
 * 这是带逻辑的输入框组件，包含值变化处理。
 * 如果需要纯UI组件，请使用 InputBase。
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ onChange, ...props }, ref) => {
    return <InputBase ref={ref} onChange={onChange} {...props} />;
  }
);

Input.displayName = "Input";

export default Input;
