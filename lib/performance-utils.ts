/**
 * PWA 性能优化工具函数
 * 用于减少手机发热和提升性能
 */

/**
 * 使用 requestIdleCallback 执行低优先级任务
 * 在浏览器空闲时执行，避免阻塞主线程
 *
 * @param callback 要执行的回调函数
 * @param timeout 超时时间（毫秒），如果在此时间内没有空闲时间，则强制执行
 * @returns 清理函数
 */
export function runWhenIdle(callback: () => void, timeout = 5000): () => void {
  if (typeof window === "undefined") {
    callback();
    return () => {};
  }

  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(
      () => {
        callback();
      },
      { timeout }
    );
    // 返回清理函数
    return () => window.cancelIdleCallback(id);
  } else {
    // 降级到 setTimeout
    const timeoutId = setTimeout(callback, 0);
    return () => clearTimeout(timeoutId);
  }
}

/**
 * 节流的 requestAnimationFrame
 * 用于优化动画性能，减少重绘频率
 *
 * @param callback 动画回调函数
 * @param fps 目标帧率（默认 30fps，适合移动设备）
 * @returns 清理函数
 */
export function throttledRAF(callback: () => void, fps = 30): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let rafId: number | null = null;
  let lastTime = 0;
  const interval = 1000 / fps;

  const animate = (currentTime: number) => {
    if (currentTime - lastTime >= interval) {
      callback();
      lastTime = currentTime;
    }
    rafId = requestAnimationFrame(animate);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  };
}

/**
 * 检测设备性能等级
 * 根据设备性能调整动画和更新频率
 */
export function getDevicePerformanceLevel(): "high" | "medium" | "low" {
  if (typeof window === "undefined" || !("navigator" in window)) {
    return "medium";
  }

  // 检测硬件并发数（CPU 核心数）
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;

  // 检测设备内存（如果支持）
  const deviceMemory = (navigator as any).deviceMemory || 4;

  // 低端设备判断
  if (hardwareConcurrency <= 2 || deviceMemory <= 2) {
    return "low";
  }

  // 高端设备判断
  if (hardwareConcurrency >= 8 && deviceMemory >= 8) {
    return "high";
  }

  return "medium";
}

/**
 * 根据设备性能获取推荐的更新频率
 */
export function getRecommendedUpdateInterval(): number {
  const performanceLevel = getDevicePerformanceLevel();

  switch (performanceLevel) {
    case "high":
      return 100; // 100ms (10fps)
    case "medium":
      return 200; // 200ms (5fps)
    case "low":
      return 500; // 500ms (2fps)
    default:
      return 200;
  }
}

/**
 * 根据设备性能获取推荐的动画帧率
 */
export function getRecommendedFPS(): number {
  const performanceLevel = getDevicePerformanceLevel();

  switch (performanceLevel) {
    case "high":
      return 60; // 60fps
    case "medium":
      return 30; // 30fps
    case "low":
      return 15; // 15fps
    default:
      return 30;
  }
}

/**
 * 检测是否在后台运行
 * 在后台时可以减少更新频率
 */
export function isPageVisible(): boolean {
  if (typeof document === "undefined") {
    return true;
  }
  return !document.hidden;
}

/**
 * 智能定时器
 * 根据页面可见性和设备性能自动调整频率
 *
 * @param callback 回调函数
 * @param baseInterval 基础间隔（毫秒）
 * @returns 清理函数
 */
export function smartInterval(
  callback: () => void,
  baseInterval: number
): () => void {
  let intervalId: NodeJS.Timeout | null = null;
  let lastCallTime = 0;

  const performanceLevel = getDevicePerformanceLevel();
  const performanceMultiplier =
    performanceLevel === "low" ? 2 : performanceLevel === "medium" ? 1.5 : 1;

  const adjustedInterval = baseInterval * performanceMultiplier;

  const tick = () => {
    const now = Date.now();

    // 如果页面不可见，延长间隔
    if (!isPageVisible()) {
      const hiddenMultiplier = 3; // 后台时降低到 1/3 频率
      if (now - lastCallTime < adjustedInterval * hiddenMultiplier) {
        scheduleNext();
        return;
      }
    }

    callback();
    lastCallTime = now;
    scheduleNext();
  };

  const scheduleNext = () => {
    if (intervalId) {
      clearTimeout(intervalId);
    }

    const nextInterval = isPageVisible()
      ? adjustedInterval
      : adjustedInterval * 3;

    intervalId = setTimeout(tick, nextInterval);
  };

  scheduleNext();

  return () => {
    if (intervalId) {
      clearTimeout(intervalId);
      intervalId = null;
    }
  };
}

/**
 * 批量 DOM 更新
 * 将多个 DOM 操作合并到一次更新中，减少重排和重绘
 */
export function batchDOMUpdates(updates: (() => void)[]): void {
  if (typeof window === "undefined") {
    updates.forEach((update) => update());
    return;
  }

  if ("requestAnimationFrame" in window) {
    requestAnimationFrame(() => {
      updates.forEach((update) => update());
    });
  } else {
    setTimeout(() => {
      updates.forEach((update) => update());
    }, 0);
  }
}

/**
 * 延迟非关键任务
 * 使用 requestIdleCallback 延迟执行非关键任务
 */
export function deferNonCriticalTask(
  task: () => void,
  priority: "low" | "medium" = "low"
): void {
  if (typeof window === "undefined") {
    // 服务端立即执行
    task();
    return;
  }

  const timeout = priority === "low" ? 5000 : 2000;

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(
      () => {
        task();
      },
      { timeout }
    );
  } else {
    // 降级到 setTimeout
    setTimeout(task, priority === "low" ? 100 : 0);
  }
}
