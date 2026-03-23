import { useState, useEffect, useRef } from "react";
import { debounce } from "@/lib/throttle-debounce";

/**
 * Simple hook to detect virtual keyboard and adjust bottom bar positioning
 * This prevents the bottom bar from appearing on top of the virtual keyboard
 */
export function useSimpleKeyboardDetection() {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const isScrollingRef = useRef(false);
  const initialHeightRef = useRef<number>(0);

  useEffect(() => {
    // Only run on mobile devices
    if (typeof window === "undefined" || window.innerWidth > 1024) return;

    initialHeightRef.current = window.innerHeight;

    // 使用防抖函数优化 scroll 事件处理
    const debouncedScrollEnd = debounce(() => {
      isScrollingRef.current = false;
    }, 150);

    const handleScroll = () => {
      isScrollingRef.current = true;
      debouncedScrollEnd();
    };

    // 使用防抖函数优化 resize 事件处理
    const debouncedResize = debounce(() => {
      // Don't detect keyboard during scrolling
      if (isScrollingRef.current) return;

      const currentHeight = window.innerHeight;
      const heightDifference = initialHeightRef.current - currentHeight;

      // Consider keyboard open if height decreased significantly
      // Increased threshold to avoid false positives from scrolling
      const keyboardOpen = heightDifference > 200;
      setIsKeyboardOpen(keyboardOpen);
    }, 500);

    const handleResize = () => {
      debouncedResize();
    };

    // Update initial height after a delay to ensure proper measurement
    const updateInitialHeight = debounce(() => {
      initialHeightRef.current = window.innerHeight;
    }, 500);
    updateInitialHeight();

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      debouncedScrollEnd.cancel();
      debouncedResize.cancel();
      updateInitialHeight.cancel();
    };
  }, []);

  return {
    isKeyboardOpen,
    getBottomBarClasses: (baseClasses: string) => {
      if (isKeyboardOpen) {
        // When keyboard is open, use top positioning to avoid overlap
        return `${baseClasses} bottom-bar-top-position`;
      }
      // When keyboard is closed, use normal bottom positioning
      return baseClasses;
    },
  };
}
