"use client";

import React, { useState, useEffect, Suspense } from "react";
import ResponsiveHeader from "@/components/ResponsiveHeader";
import Footer from "@/components/Footer";
import Sidebar from "@/components/Sidebar";
import Bottombar from "@/components/Bottombar";
import AuthModal from "@/components/modals/AuthModal";
import PWAInstallBanner from "@/components/PWAInstallBanner";

import { useOverlay } from "@/context/OverlayProvider";
import NotificationsPanel from "@/components/ui/notification/Panel";
import NotificationsDrawer from "@/components/overlays/NotificationsDrawer";
import { usePathname } from "next/navigation";
import PageLoader from "@/components/ui/PageLoader";
import { useAppSelector } from "@/store/hooks";
import { useSidebar } from "@/context/SidebarProvider";
import { useMobileDetection } from "@/hooks/useMobileDetection";
import { throttle } from "@/lib/throttle-debounce";
import { VIEW_ALL_PAGES } from "@/constants/homepage";

interface LayoutContentProps {
  children: React.ReactNode;
}

export default function LayoutContent({ children }: LayoutContentProps) {
  const { isCollapsed } = useSidebar();
  const { isLoading, isInitialLoad } = useAppSelector((state) => state.loading);
  const { isNotificationsOpen, isProfileOpen, closeOverlay } = useOverlay();
  const [isMobileHeader, setIsMobileHeader] = useState(false);
  const pathname = usePathname();
  const isMobile = useMobileDetection();

  // Page type detection
  const isAlliancePage = pathname?.startsWith("/alliance");
  const isHashgamePage = pathname?.startsWith("/hashgames");
  const isViewAllPage = VIEW_ALL_PAGES.includes(
    pathname as (typeof VIEW_ALL_PAGES)[number]
  );
  const shouldShowSidebar = !isMobileHeader || isViewAllPage;

  // Determine if bottom bar should be shown
  const shouldShowBottomBar =
    (!isMobileHeader && !isAlliancePage && !isProfileOpen) ||
    (isMobileHeader && isViewAllPage);

  // Helper function to reset main content styles
  const resetMainContentStyles = () => {
    const mainContentEl = document.querySelector(
      ".main-content"
    ) as HTMLElement;
    if (mainContentEl) {
      mainContentEl.style.overflowY = "";
      mainContentEl.style.overflowX = "";
      mainContentEl.style.height = "";
    }
    document.body.classList.remove("sidebar-scrolling");
  };
  // Reset styles when sidebar state changes
  useEffect(() => {
    const isMobileSidebarOpen = isMobile && !isCollapsed;
    const isBodyLocked = document.body.style.position === "fixed";

    resetMainContentStyles();

    if (!isMobileSidebarOpen && !isBodyLocked) {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
    }
  }, [isCollapsed, isMobileHeader, isMobile]);

  // Handle window resize to ensure main content uses top-level scrolling
  useEffect(() => {
    const handleResize = () => {
      resetMainContentStyles();
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };

    const throttledResize = throttle(handleResize, 200);
    window.addEventListener("resize", throttledResize);
    return () => {
      window.removeEventListener("resize", throttledResize);
      throttledResize.cancel();
    };
  }, []);

  // Virtual keyboard state is now handled in the useVirtualKeyboard hook
  // No need for additional body class management here

  // Only show loading on initial app load
  if (isLoading && isInitialLoad) {
    return <PageLoader message="Loading app..." />;
  }

  return (
    <>
      <Suspense
        fallback={
          <div>
            <span>Loading header...</span>
          </div>
        }
      >
        <ResponsiveHeader onHeaderTypeChange={setIsMobileHeader} />
      </Suspense>
      <main
        className={`w-full ${
          isMobileHeader ? "pt-[56px] sm:pt-[64px]" : "pt-[56px]"
        } relative z-60 transition-all duration-300`}
      >
        <div className="w-full max-w-[100vw] min-h-[calc(100dvh-56px)]">
          {shouldShowSidebar && <Sidebar />}
          <div
            className={`main-content ${
              shouldShowSidebar
                ? isCollapsed
                  ? "lg:ml-[70px]"
                  : "lg:ml-[248px]"
                : "w-full"
            } ${isNotificationsOpen && !isMobileHeader ? "lg:mr-[420px]" : ""}`}
          >
            {/* 移除重复的容器，让页面组件自己控制宽度 */}
            {children}
            {!isHashgamePage && !isAlliancePage && <Footer />}
          </div>
          {isNotificationsOpen && !isMobileHeader && (
            <div
              className={`hidden lg:flex w-[420px] h-[calc(100dvh-56px-59px)] lg:h-[calc(100dvh-56px)] bg-[#0f141c] border-l border-gray-700 flex-shrink-0 fixed right-0 top-[56px] z-[60]`}
            >
              <NotificationsPanel onClose={closeOverlay} />
            </div>
          )}
        </div>

        {/* Mobile notification overlay - show on mobile devices */}
        {isNotificationsOpen && (
          <div className="lg:hidden">
            <NotificationsDrawer onClose={closeOverlay} />
          </div>
        )}
      </main>
      {/* Show bottom bar: desktop (when not alliance/profile) OR mobile (when on view-all pages) */}
      {shouldShowBottomBar && <Bottombar />}

      <PWAInstallBanner />
      <AuthModal />
    </>
  );
}
