"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import dynamic from "next/dynamic";
import { useScrollLock } from "../hooks/useScrollLock";

// Overlay types
export type OverlayType =
  | "notifications"
  | "profile"
  | "currencySelection"
  | null;

interface OverlayState {
  type: OverlayType;
  isOpen: boolean;
  data?: any; // For passing additional data to overlays
}

interface OverlayContextType {
  // Overlay state
  overlayState: OverlayState;

  // Overlay controls
  openOverlay: (type: OverlayType, data?: any) => void;
  closeOverlay: () => void;

  // Specific overlay helpers
  openNotifications: () => void;
  openProfile: () => void;
  openCurrencySelection: () => void;

  // State getters
  isNotificationsOpen: boolean;
  isProfileOpen: boolean;
  isCurrencySelectionOpen: boolean;
}

const OverlayContext = createContext<OverlayContextType | undefined>(undefined);

export const useOverlay = () => {
  const context = useContext(OverlayContext);
  if (context === undefined) {
    // Return a fallback context instead of throwing an error
    return {
      overlayState: { type: null, isOpen: false, data: null },
      openOverlay: () => {},
      closeOverlay: () => {},
      openNotifications: () => {},
      openProfile: () => {},
      openCurrencySelection: () => {},
      isNotificationsOpen: false,
      isProfileOpen: false,
      isCurrencySelectionOpen: false,
    };
  }
  return context;
};

interface OverlayProviderProps {
  children: ReactNode;
}

export const OverlayProvider: React.FC<OverlayProviderProps> = ({
  children,
}) => {
  const [overlayState, setOverlayState] = useState<OverlayState>({
    type: null,
    isOpen: false,
    data: null,
  });

  const openOverlay = (type: OverlayType, data?: any) => {
    setOverlayState({
      type,
      isOpen: true,
      data,
    });
  };

  const closeOverlay = () => {
    setOverlayState({
      type: null,
      isOpen: false,
      data: null,
    });
  };

  // Specific overlay helpers
  const openNotifications = () => openOverlay("notifications");
  const openProfile = () => openOverlay("profile");
  const openCurrencySelection = () => openOverlay("currencySelection");

  // State getters
  const isNotificationsOpen =
    overlayState.type === "notifications" && overlayState.isOpen;
  const isProfileOpen = overlayState.type === "profile" && overlayState.isOpen;
  const isCurrencySelectionOpen =
    overlayState.type === "currencySelection" && overlayState.isOpen;

  // 使用统一的滚动锁定管理
  // 注意：移动端菜单的滚动锁定由 Overlay 组件自己管理
  const shouldLockScroll = overlayState.isOpen;

  // 使用统一的滚动锁定 hook
  useScrollLock({
    isLocked: shouldLockScroll,
    useLayout: false, // 其他 overlay 不需要优先执行
  });

  // Handle escape key to close overlays
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && overlayState.isOpen) {
        closeOverlay();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [overlayState.isOpen]);

  const value: OverlayContextType = {
    overlayState,
    openOverlay,
    closeOverlay,
    openNotifications,
    openProfile,
    openCurrencySelection,
    isNotificationsOpen,
    isProfileOpen,
    isCurrencySelectionOpen,
  };

  // Dynamically import overlay components
  const ProfileOverlay = dynamic(
    () => import("@/components/overlays/ProfileOverlay"),
    { ssr: false }
  );

  const CurrencySelectionOverlay = dynamic(
    () => import("@/components/overlays/CurrencySelectionOverlay"),
    { ssr: false }
  );

  return (
    <OverlayContext.Provider value={value}>
      {children}

      {/* Render overlays based on current state */}
      {isProfileOpen && <ProfileOverlay onClose={closeOverlay} />}
      {isCurrencySelectionOpen && (
        <CurrencySelectionOverlay onClose={closeOverlay} />
      )}
    </OverlayContext.Provider>
  );
};
