import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 重新导出节流和防抖函数
export { debounce, throttle } from "./throttle-debounce";
