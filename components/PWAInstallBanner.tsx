"use client";

import { isRunningAsPWA, getPWADetectionDetails } from "@/hooks/usePWAInstall";
import { useCallback, useState, useMemo, memo } from "react";
import { useMobileDetection } from "@/hooks/useMobileDetection";
import { useSidebar } from "@/context/SidebarProvider";
import { usePathname } from "next/navigation";
import { TDButton, CloseButton } from "./ui";

/**
 * PWA 安装横幅
 * - 只要不是在 PWA 应用中打开就显示横幅
 * - 可通过 X 关闭，关闭态仅用 useState，大刷新后会再显示
 * - 从已安装的 PWA 应用进入：不显示
 */
function PWAInstallBanner() {
  const [isDismissed, setIsDismissed] = useState(false);
  const isMobile = useMobileDetection();
  const { isCollapsed } = useSidebar();
  const pathname = usePathname();

  // 检测是否在 PWA 应用中运行（仅检测运行环境，不依赖 localStorage）
  const isRunningAsPWAApp = isRunningAsPWA();

  const handleAccept = useCallback(() => {
    if (typeof window !== "undefined") window.location.href = "/install-app";
  }, []);

  const handleDismiss = useCallback(() => setIsDismissed(true), []);

  const position = useMemo(
    () => ({
      bottom: isMobile ? "calc(3.6875rem)" : "0",
      left:
        !isMobile && !isCollapsed
          ? "248px"
          : !isMobile && isCollapsed
            ? "70px"
            : "0",
    }),
    [isMobile, isCollapsed]
  );

  // 在 PWA 应用中打开：不显示横幅
  if (isRunningAsPWAApp) return null;
  // 在安装页面：不显示横幅
  if (pathname === "/install-app") return null;
  // 用户手动关闭：不显示横幅（刷新后会重新显示）
  if (isDismissed) return null;

  const installText = isMobile ? "App" : "on the Desktop";

  return (
    <div
      className="fixed right-0 z-[9998] bg-[rgb(15,23,32)] border-t border-white-8 shadow-lg"
      style={{
        left: position.left,
        bottom: position.bottom,
        paddingBottom: `calc(0.5rem + env(safe-area-inset-bottom, 0px))`,
        zIndex: 9998,
      }}
    >
      <div className="flex w-full items-center justify-center gap-2 px-4 py-2.5 sm:gap-3 lg:px-4 lg:py-2">
        <div className="flex h-3 w-3 flex-shrink-0 items-center justify-center sm:h-4 sm:w-4">
          <img
            src="/images/brand/cookie.svg"
            alt=""
            className="h-full w-full object-contain"
            loading="lazy"
          />
        </div>
        <div className="flex flex-shrink-0 items-center justify-center gap-1 sm:gap-2">
          <span className="text-sm font-medium text-casper whitespace-nowrap sm:text-md">
            Install
          </span>
          <img
            src="/images/logo.svg"
            className="h-6 px-1 object-contain sm:h-7 sm:px-2"
            alt=""
            loading="lazy"
          />
          <span className="text-sm font-medium text-casper whitespace-nowrap sm:text-md">
            {installText}
          </span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
          <TDButton
            type="blue"
            onClick={handleAccept}
            className="h-[1.875rem] w-[4.5rem] rounded-lg transition-opacity active:opacity-80 sm:h-[2.0625rem] sm:w-[5.3125rem]"
          >
            <span className="text-[0.75rem] font-semibold sm:text-[0.85rem]">
              Accept
            </span>
          </TDButton>
          <CloseButton
            onClick={handleDismiss}
            className="flex-shrink-0 h-7 w-7 sm:h-8 sm:w-8"
          />
        </div>
      </div>
    </div>
  );
}

export default memo(PWAInstallBanner);
