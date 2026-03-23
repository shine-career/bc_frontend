/**
 * 统一的移动端检测 Hook
 * 避免多个组件各自维护移动端状态导致的不同步问题
 *
 * 使用多种检测方法确保准确性：
 * 1. 媒体查询（主要方法）- 响应式设计的最佳实践
 * 2. 触摸能力检测（辅助方法）- 检测设备是否支持触摸
 * 3. 用户代理检测（辅助方法）- 作为后备方案
 */

import { useState, useEffect, useMemo } from "react";
import { useThrottle } from "./useThrottle";

const MOBILE_BREAKPOINT = 1024;

/**
 * 检测设备是否支持触摸
 */
function hasTouchSupport(): boolean {
  if (typeof window === "undefined") return false;

  // 方法1: 检查触摸事件支持（最可靠的方法）
  if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
    return true;
  }

  // 方法2: 检查触摸相关 API（兼容旧浏览器，已弃用但保留作为后备）
  // 注意：DocumentTouch 是已弃用的 API，仅用于向后兼容
  const win = window as any;
  if (win.DocumentTouch && document instanceof win.DocumentTouch) {
    return true;
  }

  return false;
}

/**
 * 通过用户代理检测移动设备（作为辅助方法）
 */
function isMobileUserAgent(): boolean {
  if (typeof window === "undefined" || !navigator.userAgent) {
    return false;
  }

  const ua = navigator.userAgent.toLowerCase();
  const mobileKeywords = [
    "mobile",
    "android",
    "iphone",
    "ipad",
    "ipod",
    "blackberry",
    "windows phone",
    "opera mini",
  ];

  // 排除桌面浏览器伪装移动端的情况
  const desktopKeywords = ["windows nt", "macintosh", "linux"];
  const isDesktopUA = desktopKeywords.some((keyword) => ua.includes(keyword));

  if (isDesktopUA && !ua.includes("mobile")) {
    return false;
  }

  return mobileKeywords.some((keyword) => ua.includes(keyword));
}

/**
 * 综合检测移动设备
 * 优先级：媒体查询 > 触摸能力 + 屏幕尺寸 > 用户代理
 */
function detectMobileDevice(): boolean {
  if (typeof window === "undefined") return false;

  // 方法1: 使用媒体查询（最可靠，与 CSS 响应式设计一致）
  const mediaQuery = window.matchMedia(
    `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
  );
  if (mediaQuery.matches) {
    return true;
  }

  // 方法2: 结合触摸能力和屏幕尺寸（处理平板等设备）
  // 如果设备支持触摸且屏幕宽度适中，可能是移动设备
  const hasTouch = hasTouchSupport();
  const screenWidth = window.innerWidth;
  const isTabletSize = screenWidth >= MOBILE_BREAKPOINT && screenWidth <= 1366;

  if (hasTouch && isTabletSize) {
    // 平板设备：如果用户代理明确标识为移动设备，则认为是移动端
    return isMobileUserAgent();
  }

  // 方法3: 用户代理检测（作为后备方案）
  // 仅在屏幕宽度接近断点时使用，避免桌面浏览器窗口缩小时的误判
  if (
    screenWidth >= MOBILE_BREAKPOINT &&
    screenWidth < MOBILE_BREAKPOINT + 200
  ) {
    return isMobileUserAgent();
  }

  return false;
}

/**
 * 移动端检测 Hook
 *
 * @returns 是否是移动端
 */
export function useMobileDetection(): boolean {
  // 使用 useMemo 缓存初始检测结果，避免 SSR 不匹配
  const initialIsMobile = useMemo(() => {
    if (typeof window === "undefined") return false;
    return detectMobileDevice();
  }, []);

  const [isMobile, setIsMobile] = useState(initialIsMobile);

  // 使用节流函数优化 resize 事件处理
  const throttledResize = useThrottle(() => {
    setIsMobile(detectMobileDevice());
  }, 200);

  // 监听媒体查询变化（更高效的方式）
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(
      `(max-width: ${MOBILE_BREAKPOINT - 1}px)`
    );

    // 媒体查询变化时的处理函数
    const handleMediaChange = (e: MediaQueryListEvent) => {
      // 当媒体查询匹配时，直接设为 true
      // 当媒体查询不匹配时，使用综合检测方法
      setIsMobile(e.matches || detectMobileDevice());
    };

    // 使用现代 API：addEventListener（addListener 已弃用）
    mediaQuery.addEventListener("change", handleMediaChange);

    // 同时监听 resize 事件作为后备（处理窗口大小变化）
    window.addEventListener("resize", throttledResize);

    return () => {
      // 使用现代 API：removeEventListener（removeListener 已弃用）
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("resize", throttledResize);
      throttledResize.cancel();
    };
  }, [throttledResize]);

  return isMobile;
}

/**
 * 移动端检测 Hook（带回调）
 *
 * @param onMobileChange 移动端状态变化时的回调
 * @returns 是否是移动端
 */
export function useMobileDetectionWithCallback(
  onMobileChange?: (isMobile: boolean) => void
): boolean {
  const isMobile = useMobileDetection();

  useEffect(() => {
    onMobileChange?.(isMobile);
  }, [isMobile, onMobileChange]);

  return isMobile;
}
