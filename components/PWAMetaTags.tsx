"use client";

import { useEffect } from "react";

/**
 * PWA Meta Tags 组件
 * 动态添加 PWA 相关的 meta 标签，包括新的 mobile-web-app-capable 标签
 * 同时注册 Service Worker（如果支持）
 */
export default function PWAMetaTags() {
  useEffect(() => {
    // 添加 mobile-web-app-capable meta 标签
    const existingTag = document.querySelector(
      'meta[name="mobile-web-app-capable"]'
    );

    if (!existingTag) {
      const metaTag = document.createElement("meta");
      metaTag.name = "mobile-web-app-capable";
      metaTag.content = "yes";
      document.head.appendChild(metaTag);
    }

    // 注册 Service Worker（始终注册，便于开发/生产环境测试 PWA 缓存）
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      // 延迟注册，避免影响首屏加载
      const timeoutId = setTimeout(async () => {
        try {
          const registration = await navigator.serviceWorker.register(
            "/sw.js",
            {
              scope: "/",
            }
          );
          console.info(
            "[Service Worker] Registered successfully:",
            registration.scope
          );

          // 监听更新
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener("statechange", () => {
                if (
                  newWorker.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  console.info(
                    "[Service Worker] New version available. Please refresh."
                  );
                }
              });
            }
          });

          registration.update();
        } catch (error) {
          console.error("[Service Worker] Registration failed:", error);
        }
      }, 1000);

      return () => {
        clearTimeout(timeoutId);
        const tag = document.querySelector(
          'meta[name="mobile-web-app-capable"]'
        );
        if (tag) {
          tag.remove();
        }
      };
    }

    // 清理函数
    return () => {
      const tag = document.querySelector('meta[name="mobile-web-app-capable"]');
      if (tag) {
        tag.remove();
      }
    };
  }, []);

  return null;
}
