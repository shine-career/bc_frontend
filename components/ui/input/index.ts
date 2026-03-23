/**
 * 统一的输入框组件导出
 */

// 基础组件（纯UI）
export { InputBase, type InputBaseProps } from "./InputBase";

// 带逻辑的组件
export { Input, type InputProps } from "./Input";
export { default } from "./Input";

// 变体组件（基于 InputBase）
export { SearchInput, type SearchInputProps } from "./SearchInput";
export { LabeledInput, type LabeledInputProps } from "./LabeledInput";
export { default as LabeledInputDefault } from "./LabeledInput";
