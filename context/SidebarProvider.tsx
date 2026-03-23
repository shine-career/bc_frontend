"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import HashHoverLayer from "@/components/HashHoverLayer";

interface SidebarContextType {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  isAuthModalOpen: boolean;
  toggleAuthModal: () => void;
  closeAuthModal: () => void;
  openAuthModalWithTab: (isLogin: boolean) => void;
  authModalInitialTab: boolean;
  setAuthModalInitialTab: (isLogin: boolean) => void;
  activeGameCategory: string;
  setActiveGameCategory: (category: string) => void;
  // Hover panel state for Hash Games
  isHashHoverOpen: boolean;
  openHashHover: () => void;
  scheduleCloseHashHover: () => void;
  cancelCloseHashHover: () => void;
  hashHoverTop: number;
  setHashHoverTop: (top: number) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

interface SidebarProviderProps {
  children: React.ReactNode;
}

export const SidebarProvider: React.FC<SidebarProviderProps> = ({
  children,
}) => {
  // Collapsed by default on mobile; open on desktop (>= 1440px)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const width = window.innerWidth;
    // Default expanded when screen width >= 1440px
    // Default collapsed when screen width <= 1024px
    // Between 1024px and 1440px: default to collapsed
    if (width >= 1440) return false;
    if (width <= 1024) return true;
    return true; // Default collapsed for 1024px < width < 1440px
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState(true); // true = login, false = register
  const [activeGameCategory, setActiveGameCategory] = useState("home");
  const [isHashHoverOpen, setIsHashHoverOpen] = useState(false);
  const [hashHoverTop, setHashHoverTop] = useState(0);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevWidthRef = useRef<number | null>(null);

  // Handle window resize: auto-adjust sidebar based on screen width
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      // Initialize previous width on first resize
      if (prevWidthRef.current === null) {
        prevWidthRef.current = width;
        return;
      }

      // Auto-expand when screen width crosses from < 1440px to >= 1440px
      if (prevWidthRef.current < 1440 && width >= 1440 && isCollapsed) {
        setIsCollapsed(false);
      }

      // Auto-collapse when screen width crosses from > 1024px to <= 1024px
      if (prevWidthRef.current > 1024 && width <= 1024 && !isCollapsed) {
        setIsCollapsed(true);
      }

      prevWidthRef.current = width;
    };

    // Initialize previous width
    if (typeof window !== "undefined") {
      prevWidthRef.current = window.innerWidth;
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleAuthModal = () => {
    setIsAuthModalOpen(!isAuthModalOpen);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const openAuthModalWithTab = (isLogin: boolean) => {
    setAuthModalInitialTab(isLogin);
    setIsAuthModalOpen(true);
  };

  const openHashHover = () => {
    // 立即打开面板，无延迟
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsHashHoverOpen(true);
  };

  const scheduleCloseHashHover = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
    }
    // 减少关闭延迟，提升响应速度（从 200ms 减少到 100ms）
    hoverCloseTimerRef.current = setTimeout(() => {
      setIsHashHoverOpen(false);
    }, 100);
  };

  // 取消关闭操作（当鼠标移入面板时调用）
  const cancelCloseHashHover = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        toggleSidebar,
        isAuthModalOpen,
        toggleAuthModal,
        closeAuthModal,
        openAuthModalWithTab,
        authModalInitialTab,
        setAuthModalInitialTab,
        activeGameCategory,
        setActiveGameCategory,
        isHashHoverOpen,
        openHashHover,
        scheduleCloseHashHover,
        cancelCloseHashHover,
        hashHoverTop,
        setHashHoverTop,
      }}
    >
      {children}
      {isHashHoverOpen && <HashHoverLayer onClose={scheduleCloseHashHover} />}
    </SidebarContext.Provider>
  );
};
