import { useEffect, useLayoutEffect, useRef } from "react";

interface UseScrollLockOptions {
  isLocked: boolean;
  isMobile?: boolean;
  useLayout?: boolean;
}

export function useScrollLock({
  isLocked,
  isMobile = false,
  useLayout = false,
}: UseScrollLockOptions) {
  const scrollPositionRef = useRef(0);
  const isLockedRef = useRef(false);

  const Effect = useLayout ? useLayoutEffect : useEffect;

  Effect(() => {
    if (isLocked) {
      scrollPositionRef.current =
        window.pageYOffset || document.documentElement.scrollTop;

      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollPositionRef.current}px`;
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      isLockedRef.current = true;
    } else {
      if (isLockedRef.current) {
        unlockScroll();
      }
    }

    return () => {
      if (isLockedRef.current) {
        unlockScroll();
      }
    };
  }, [isLocked, isMobile, useLayout]);

  const unlockScroll = () => {
    if (document.body.style.position !== "fixed") {
      return;
    }

    const savedTop = document.body.style.top;
    let scrollPosition = scrollPositionRef.current;

    if (savedTop && savedTop !== "auto" && savedTop.includes("px")) {
      const topValue = parseInt(savedTop.replace("px", "").replace("-", ""));
      if (!isNaN(topValue)) {
        scrollPosition = topValue;
      }
    }

    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    window.scrollTo(0, scrollPosition);

    isLockedRef.current = false;
  };

  return {
    unlock: unlockScroll,
    scrollPosition: scrollPositionRef.current,
  };
}
