import { useMemo, useRef, useEffect } from "react";
import { debounce, type DebouncedFunction } from "@/lib/throttle-debounce";

/**
 * 防抖 Hook（用于 React 组件）
 *
 * @param callback 回调函数
 * @param delay 延迟时间（毫秒）
 * @param immediate 是否立即执行
 * @returns 防抖后的回调函数
 *
 * @example
 * const [searchValue, setSearchValue] = useState('');
 * const debouncedSearch = useDebounce((value: string) => {
 *   // 搜索逻辑
 *   console.log('Searching:', value);
 * }, 300);
 *
 * <input
 *   value={searchValue}
 *   onChange={(e) => {
 *     setSearchValue(e.target.value);
 *     debouncedSearch(e.target.value);
 *   }}
 * />
 */
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  immediate = false
): DebouncedFunction<T> {
  const callbackRef = useRef(callback);

  // 更新回调引用
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // 创建防抖函数
  const debouncedFn = useMemo(
    () =>
      debounce(
        ((...args: Parameters<T>) => {
          callbackRef.current(...args);
        }) as T,
        delay,
        immediate
      ),
    [delay, immediate]
  );

  // 清理函数
  useEffect(() => {
    return () => {
      debouncedFn.cancel();
    };
  }, [debouncedFn]);

  return debouncedFn;
}
