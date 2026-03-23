"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { AUTH_CHANGED_EVENT, getIsLoggedIn } from "@/lib/auth";
import { throttle } from "@/lib/throttle-debounce";

interface ProfileContextType {
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};

interface ProfileProviderProps {
  children: React.ReactNode;
}

export const ProfileProvider: React.FC<ProfileProviderProps> = ({
  children,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // ✅ Close profile if user logs out
  useEffect(() => {
    const handleAuthChanged = () => {
      if (!getIsLoggedIn()) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
    };
  }, []);

  // ✅ Close profile if switching to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isProfileOpen) {
        setIsProfileOpen(false);
      }
    };

    // 使用节流函数优化 resize 事件处理
    const throttledResize = throttle(handleResize, 200);

    window.addEventListener("resize", throttledResize);
    return () => {
      window.removeEventListener("resize", throttledResize);
      throttledResize.cancel();
    };
  }, [isProfileOpen]);

  return (
    <ProfileContext.Provider value={{ isProfileOpen, setIsProfileOpen }}>
      {children}
    </ProfileContext.Provider>
  );
};
