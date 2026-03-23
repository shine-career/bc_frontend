/**
 * 统一的按钮组件导出
 */

// 基础组件（纯UI）
export {
  ButtonBase,
  type ButtonBaseProps,
  type ButtonVariant,
  type ButtonSize,
} from "./ButtonBase";

// 带逻辑的组件
export { Button, type ButtonProps } from "./Button";
export { default } from "./Button";

// 变体组件（基于 ButtonBase）
export { default as BlackButton } from "./variants/BlackButton";
export { default as TDButton } from "./variants/TDButton";
export { default as FlatButton } from "./variants/FlatButton";
export { default as CloseButton } from "./CloseButton";
