/**
 * 模拟登录工具（仅用于开发测试）
 *
 * 使用方法：
 * 1. 在浏览器控制台中输入：window.mockLogin()
 * 2. 或者在代码中导入使用：import { mockLogin } from '@/lib/mockAuth'
 */

import { store } from "@/store";
import { mockLogin as mockLoginAction } from "@/store/slices/authSlice";

/**
 * 模拟登录功能
 * 设置一个测试用户并登录状态
 */
export function mockLogin() {
  if (process.env.NODE_ENV === "production") {
    console.warn("⚠️ Mock login is disabled in production");
    return;
  }

  store.dispatch(mockLoginAction());
  // eslint-disable-next-line no-console
  console.log("✅ Mock login completed! You are now logged in as test user.");
  // eslint-disable-next-line no-console
  console.log("📧 Email: test@example.com");
  // eslint-disable-next-line no-console
  console.log("👤 Username: testuser");
}

/**
 * 将 mockLogin 函数挂载到 window 对象，方便在控制台中使用
 */
if (typeof window !== "undefined") {
  (window as any).mockLogin = mockLogin;
  // eslint-disable-next-line no-console
  console.log(
    "💡 Tip: You can use window.mockLogin() in the console to test login"
  );
}
