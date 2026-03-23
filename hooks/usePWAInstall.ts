"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const PWA_INSTALLED_STORAGE_KEY = "pwa_installed";

/**
 * 从 localStorage 读取「用户曾完成安装」标记
 * 用于在浏览器标签页访问时也能隐藏横幅（standalone 仅在以 PWA 窗口打开时为 true）
 */
function getPWAInstalledFromStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(PWA_INSTALLED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function setPWAInstalledInStorage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PWA_INSTALLED_STORAGE_KEY, "true");
  } catch {
    /* ignore */
  }
}

/**
 * 清除「已安装」持久化标记
 * 当浏览器触发 beforeinstallprompt（可安装）且当前在浏览器标签页访问时调用，
 * 表示用户可能已卸载 PWA，需重新显示安装横幅
 */
function clearPWAInstalledFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PWA_INSTALLED_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * PWA 安装提示事件接口
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * PWA 检测结果
 */
interface PWADetectionResult {
  isStandalone: boolean;
  isIOSStandalone: boolean;
  isAndroidApp: boolean;
}

/**
 * 检测设备上是否已安装 PWA
 * 使用多种检测方法确保准确性
 *
 * @returns 检测结果对象，包含各种检测方法的结果
 */
function detectPWAStatus(): PWADetectionResult {
  if (typeof window === "undefined") {
    return {
      isStandalone: false,
      isIOSStandalone: false,
      isAndroidApp: false,
    };
  }

  // 方法1: 检查 display-mode (最可靠的标准方法)
  // standalone: 独立窗口模式（PWA 安装后的标准模式）
  // fullscreen: 全屏模式（某些 PWA 配置）
  // minimal-ui: 最小化 UI 模式（某些 PWA 配置）
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches;

  // 方法2: iOS Safari 特殊检测
  // iOS Safari 在 PWA 模式下会设置 navigator.standalone = true
  const isIOSStandalone = (window.navigator as any).standalone === true;

  // 方法3: Android 检测 (通过 referrer)
  // Android 从 PWA 启动时，referrer 会包含 android-app://
  const isAndroidApp = document.referrer.includes("android-app://");

  // 方法4: 检查 window.location 是否在独立窗口模式
  // 某些浏览器在 PWA 模式下会设置特殊标识
  const isWindowMode =
    (window as any).location?.protocol === "app:" ||
    (window as any).location?.hostname === "";

  // 方法5: 检查是否缺少浏览器 UI 元素（辅助检测）
  // PWA 模式下通常没有地址栏等浏览器 UI
  const hasNoBrowserUI =
    window.navigator.userAgent.includes("Mobile") &&
    !window.navigator.userAgent.includes("Safari") &&
    window.matchMedia("(display-mode: standalone)").matches;

  return {
    isStandalone: isStandalone || isWindowMode || hasNoBrowserUI,
    isIOSStandalone,
    isAndroidApp,
  };
}

/**
 * 检查当前是否以 PWA 窗口运行（standalone / 从桌面图标打开）
 */
function checkIfRunningAsPWA(): boolean {
  const detection = detectPWAStatus();
  return (
    detection.isStandalone ||
    detection.isIOSStandalone ||
    detection.isAndroidApp
  );
}

/**
 * 导出检测函数，供外部组件使用
 */
export function isRunningAsPWA(): boolean {
  return checkIfRunningAsPWA();
}

/**
 * 导出详细检测结果，供调试使用
 */
export function getPWADetectionDetails(): PWADetectionResult & {
  isRunningAsPWA: boolean;
  hasStorageFlag: boolean;
} {
  const detection = detectPWAStatus();
  return {
    ...detection,
    isRunningAsPWA: checkIfRunningAsPWA(),
    hasStorageFlag: getPWAInstalledFromStorage(),
  };
}

/**
 * 综合判断是否应视为「已安装」：
 * - 当前以 PWA 窗口运行，或
 * - 本地已记录用户曾完成安装（appinstalled / 从桌面打开过）
 * 这样即使用户在浏览器标签页访问，安装后也不会再显示横幅。
 */
function checkIfPWAInstalled(): boolean {
  return checkIfRunningAsPWA() || getPWAInstalledFromStorage();
}

/**
 * PWA 安装 Hook 返回值类型
 */
export interface UsePWAInstallReturn {
  /** 是否可以安装（浏览器支持安装提示） */
  isInstallable: boolean;
  /** 是否已安装（设备上已安装 PWA） */
  isInstalled: boolean;
  /** 安装 PWA 的函数 */
  installPWA: () => Promise<boolean>;
}

/**
 * Hook to handle PWA installation
 * Detects if the app can be installed and provides installation functionality
 *
 * 功能：
 * 1. 检测设备是否已安装 PWA
 * 2. 监听浏览器安装提示事件
 * 3. 提供安装功能
 * 4. 事件驱动的状态更新（避免不必要的检测）
 *
 * @returns PWA 安装相关的状态和方法
 */
export function usePWAInstall(): UsePWAInstallReturn {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => checkIfPWAInstalled());

  // 使用 ref 存储 visibility 状态，避免闭包问题
  const wasHiddenRef = useRef(document.hidden);

  /**
   * 更新安装状态的辅助函数
   * 使用 useCallback 优化，避免在依赖变化时重新创建
   */
  const updateInstalledStatus = useCallback(() => {
    const runningAsPWA = checkIfRunningAsPWA();
    if (runningAsPWA) {
      setPWAInstalledInStorage();
    }
    const installed = checkIfPWAInstalled();
    setIsInstalled((prev) => {
      if (prev !== installed) return installed;
      return prev;
    });
    if (installed) {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
    return installed;
  }, []);

  /**
   * 处理 beforeinstallprompt 事件
   * 仅在未安装时保存安装提示事件。
   * 若当前在浏览器标签页（非 standalone）：清除「已安装」标记并更新状态，
   * 以便用户删除 PWA 后再次访问时重新显示横幅。
   */
  const handleBeforeInstallPrompt = useCallback((e: Event) => {
    const runningAsPWA = checkIfRunningAsPWA();
    if (runningAsPWA) {
      return;
    }

    // 浏览器认为可安装（含用户刚卸载后再次访问）。清除已安装标记，确保横幅重新显示
    clearPWAInstalledFromStorage();
    setIsInstalled(false);

    e.preventDefault();
    setDeferredPrompt(e as BeforeInstallPromptEvent);
    setIsInstallable(true);
  }, []);

  /**
   * 处理 appinstalled 事件
   * 安装完成后立即更新状态并持久化，以便在浏览器标签页访问时也不显示横幅
   */
  const handleAppInstalled = useCallback(() => {
    setPWAInstalledInStorage();
    setIsInstalled(true);
    setIsInstallable(false);
    setDeferredPrompt(null);
  }, []);

  /**
   * 处理 visibilitychange 事件
   * 仅在页面从隐藏变为可见时检测一次
   * 这样可以检测用户从浏览器切换到 PWA 的情况
   */
  const handleVisibilityChange = useCallback(() => {
    const isNowVisible = !document.hidden;
    const wasHidden = wasHiddenRef.current;

    // 只在从隐藏变为可见时检测（避免频繁检测）
    if (wasHidden && isNowVisible) {
      updateInstalledStatus();
    }

    wasHiddenRef.current = document.hidden;
  }, [updateInstalledStatus]);

  // 设置事件监听器和定期检测
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 组件挂载时立即检测一次
    updateInstalledStatus();

    // 初始化 visibility 状态
    wasHiddenRef.current = document.hidden;

    // 添加事件监听器
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // 定期检测 PWA 状态（每 2 秒检测一次，确保及时更新）
    // 使用较长的间隔避免性能问题
    const intervalId = setInterval(() => {
      const installed = checkIfPWAInstalled();
      if (installed) {
        updateInstalledStatus();
        clearInterval(intervalId); // 一旦检测到已安装，停止定期检测
      }
    }, 2000);

    // 清理函数
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(intervalId);
    };
  }, [
    handleBeforeInstallPrompt,
    handleAppInstalled,
    handleVisibilityChange,
    updateInstalledStatus,
  ]);

  /**
   * 安装 PWA
   * 使用 useCallback 优化，避免在依赖变化时重新创建
   */
  const installPWA = useCallback(async (): Promise<boolean> => {
    // 如果已经安装，直接返回成功
    if (checkIfPWAInstalled()) {
      return true;
    }

    // 如果没有安装提示事件，跳转到安装说明页面
    if (!deferredPrompt) {
      if (typeof window !== "undefined") {
        window.location.href = "/install-app";
      }
      return false;
    }

    try {
      // 显示安装提示
      await deferredPrompt.prompt();

      // 等待用户响应
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === "accepted") {
        setPWAInstalledInStorage();
        setIsInstallable(false);
        setDeferredPrompt(null);
        setIsInstalled(true);
        return true;
      } else {
        // 用户取消了安装
        return false;
      }
    } catch (error) {
      console.error("Error installing PWA:", error);
      // 发生错误时，跳转到安装说明页面
      if (typeof window !== "undefined") {
        window.location.href = "/install-app";
      }
      return false;
    }
  }, [deferredPrompt]);

  return {
    isInstallable,
    isInstalled,
    installPWA,
  };
}
