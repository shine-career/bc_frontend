"use client";

import { useAuthInit } from "@/hooks/useAuthInit";
import { useEffect } from "react";

// Import mock auth (only loads in development)
if (process.env.NODE_ENV !== "production") {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  void import("@/lib/mockAuth");
}

/**
 * Client component to initialize authentication state
 * This runs on the client side to fetch user profile when token exists
 */
export default function AuthInitializer() {
  useAuthInit();

  // Log mock login instructions in development
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.log(
        "%c💡 开发提示",
        "color: #4CAF50; font-weight: bold; font-size: 14px"
      );
      // eslint-disable-next-line no-console
      console.log(
        "%c在控制台输入 window.mockLogin() 可以模拟登录测试账号",
        "color: #2196F3; font-size: 12px"
      );
      // eslint-disable-next-line no-console
      console.log(
        "%c测试账号信息：\n📧 Email: test@example.com\n👤 Username: testuser",
        "color: #666; font-size: 11px"
      );
    }
  }, []);

  return null; // This component doesn't render anything
}
