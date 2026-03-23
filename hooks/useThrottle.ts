import { useMemo, useRef, useEffect } from "react";
import { throttle, type ThrottledFunction } from "@/lib/throttle-debounce";

/**
 * 节流 Hook（用于 React 组件）
 *
 * @param callback 回调函数
 * @param limit 时间间隔（毫秒）
 * @param options 选项配置
 * @param options.leading 是否在开始时执行（默认 true）
 * @param options.trailing 是否在结束时执行（默认 true）
 * @returns 节流后的回调函数
 *
 * @example
 * const throttledScroll = useThrottle(() => {
 *   // 滚动处理逻辑
 *   console.log('Scrolling');
 * }, 200);
 *
 * useEffect(() => {
 *   window.addEventListener('scroll', throttledScroll);
 *   return () => {
 *     window.removeEventListener('scroll', throttledScroll);
 *     throttledScroll.cancel();
 *   };
 * }, [throttledScroll]);
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  limit: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): ThrottledFunction<T> {
  const callbackRef = useRef(callback);

  // 更新回调引用
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // 创建节流函数
  const throttledFn = useMemo(
    () =>
      throttle(
        ((...args: Parameters<T>) => {
          callbackRef.current(...args);
        }) as T,
        limit,
        options
      ),
    [limit, options.leading, options.trailing]
  );

  // 清理函数
  useEffect(() => {
    return () => {
      throttledFn.cancel();
    };
  }, [throttledFn]);

  return throttledFn;
}
