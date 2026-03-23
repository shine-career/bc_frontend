"use client";

import { useEffect, useRef } from "react";
import { useSidebar } from "@/context/SidebarProvider";

/**
 * Helper function to get a cookie value by name
 */
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;

  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [cookieName, cookieValue] = cookie.trim().split("=");
    if (cookieName === name) {
      return decodeURIComponent(cookieValue);
    }
  }
  return null;
}

/**
 * Helper function to delete a cookie
 */
function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax`;
}

/**
 * AuthGuard component that checks for auth_redirect cookie
 * and opens the login modal when unauthorized access is detected.
 * This component works in conjunction with the middleware to handle
 * route protection at the routing layer.
 */
export default function AuthGuard() {
  const { openAuthModalWithTab } = useSidebar();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Check for auth_redirect cookie
    const redirectPath = getCookie("auth_redirect");

    if (redirectPath && !hasTriggeredRef.current) {
      // Mark as triggered to prevent multiple modal opens
      hasTriggeredRef.current = true;

      // Store redirect path in sessionStorage for post-login navigation
      sessionStorage.setItem("auth_redirect", redirectPath);

      // Delete the cookie immediately
      deleteCookie("auth_redirect");

      // Open the login modal (true = login tab)
      openAuthModalWithTab(true);
    }
  }, [openAuthModalWithTab]);

  // Reset the trigger flag when component unmounts
  useEffect(() => {
    return () => {
      hasTriggeredRef.current = false;
    };
  }, []);

  return null; // This component doesn't render anything
}
