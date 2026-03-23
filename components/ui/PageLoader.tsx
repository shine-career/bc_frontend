"use client";

import React, { useState, useEffect } from "react";
import {
  smartInterval,
  getDevicePerformanceLevel,
} from "@/lib/performance-utils";

interface PageLoaderProps {
  message?: string;
}

const PageLoader: React.FC<PageLoaderProps> = ({ message = "Loading..." }) => {
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    // 根据设备性能调整更新频率，减少 CPU 使用和发热
    const performanceLevel = getDevicePerformanceLevel();
    const baseInterval =
      performanceLevel === "low"
        ? 500
        : performanceLevel === "medium"
          ? 300
          : 200;

    // 使用智能定时器，在页面不可见时自动降低频率
    const cleanup = smartInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        // 根据性能等级调整进度增量
        const increment =
          performanceLevel === "low"
            ? 10
            : performanceLevel === "medium"
              ? 12
              : 15;
        return prev + Math.random() * increment;
      });
    }, baseInterval);

    return cleanup;
  }, []);

  return (
    <div className="fixed inset-0 loading-bg flex flex-col z-[9999]">
      {/* Red Progress Bar at Top */}
      <div className="w-full lg:h-4 h-2">
        <div
          className="h-full bg-crimson rounded-r-full transition-all duration-300 ease-out"
          style={{ width: `${Math.min(loadingProgress, 100)}%` }}
        />
      </div>

      {/* Centered Logo */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex justify-center items-center">
          {/* 777 Logo with Flaming Soccer Ball */}
          <img src="/images/logo.svg" className="h-[96px]" alt="logo" />
        </div>
      </div>
    </div>
  );
};

export default PageLoader;
