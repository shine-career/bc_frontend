/**
 * 节流和防抖工具函数
 *
 * 用于优化频繁触发的事件处理函数
 */

/**
 * 防抖函数返回类型
 */
export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel(): void;
  flush(): void;
}

/**
 * 节流函数返回类型
 */
export interface ThrottledFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel(): void;
  flush(): void;
}

/**
 * 防抖函数 (Debounce)
 *
 * 在事件被触发 n 秒后再执行回调，如果在这 n 秒内又被触发，则重新计时
 *
 * @param func 要防抖的函数
 * @param wait 等待时间（毫秒）
 * @param immediate 是否立即执行（第一次调用时立即执行）
 * @returns 防抖后的函数，包含 cancel 和 flush 方法
 *
 * @example
 * const handleSearch = debounce((value: string) => {
 *   console.log('Searching for:', value);
 * }, 300);
 *
 * input.addEventListener('input', (e) => {
 *   handleSearch(e.target.value);
 * });
 *
 * // 取消待执行的函数
 * handleSearch.cancel();
 *
 * // 立即执行并取消后续调用
 * handleSearch.flush();
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): DebouncedFunction<T> {
  let timeout: NodeJS.Timeout | null = null;
  let args: Parameters<T> | null = null;
  let context: any = null;
  let result: ReturnType<T> | undefined;

  const later = () => {
    timeout = null;
    if (!immediate && args) {
      result = func.apply(context, args);
      args = null;
      context = null;
    }
  };

  const debounced = function executedFunction(
    this: any,
    ...newArgs: Parameters<T>
  ): void {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    context = this;
    args = newArgs;

    const callNow = immediate && !timeout;

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);

    if (callNow) {
      result = func.apply(context, args);
      args = null;
      context = null;
    }
  } as DebouncedFunction<T>;

  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    args = null;
    context = null;
  };

  debounced.flush = () => {
    if (timeout && args) {
      clearTimeout(timeout);
      timeout = null;
      result = func.apply(context, args);
      args = null;
      context = null;
    }
    return result;
  };

  return debounced;
}

/**
 * 节流函数 (Throttle)
 *
 * 规定在一个单位时间内，只能触发一次函数。如果这个单位时间内触发多次函数，只有一次生效
 *
 * @param func 要节流的函数
 * @param limit 时间间隔（毫秒）
 * @param options 选项配置
 * @param options.leading 是否在开始时执行（默认 true）
 * @param options.trailing 是否在结束时执行（默认 true）
 * @returns 节流后的函数，包含 cancel 和 flush 方法
 *
 * @example
 * const handleScroll = throttle(() => {
 *   console.log('Scrolling');
 * }, 200);
 *
 * window.addEventListener('scroll', handleScroll);
 *
 * // 取消待执行的函数
 * handleScroll.cancel();
 *
 * // 立即执行并取消后续调用
 * handleScroll.flush();
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number,
  options: { leading?: boolean; trailing?: boolean } = {}
): ThrottledFunction<T> {
  const { leading = true, trailing = true } = options;
  let timeout: NodeJS.Timeout | null = null;
  let lastRan: number = 0;
  let lastArgs: Parameters<T> | null = null;
  let lastContext: any = null;
  let result: ReturnType<T> | undefined;

  const throttled = function executedFunction(
    this: any,
    ...args: Parameters<T>
  ): void {
    const now = Date.now();
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    lastContext = this;
    lastArgs = args;

    if (!lastRan && !leading) {
      lastRan = now;
    }

    const remaining = limit - (now - lastRan);

    if (remaining <= 0 || remaining > limit) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      lastRan = now;
      result = func.apply(lastContext, lastArgs);
      lastContext = null;
      lastArgs = null;
    } else if (!timeout && trailing) {
      timeout = setTimeout(() => {
        lastRan = leading ? Date.now() : 0;
        timeout = null;
        if (lastArgs) {
          result = func.apply(lastContext, lastArgs);
          lastContext = null;
          lastArgs = null;
        }
      }, remaining);
    }
  } as ThrottledFunction<T>;

  throttled.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    lastRan = 0;
    lastArgs = null;
    lastContext = null;
  };

  throttled.flush = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    if (lastArgs) {
      lastRan = Date.now();
      result = func.apply(lastContext, lastArgs);
      lastContext = null;
      lastArgs = null;
    }
    return result;
  };

  return throttled;
}
