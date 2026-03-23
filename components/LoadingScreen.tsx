"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setInitialLoadComplete } from "@/store/slices/loadingSlice";
import { useI18n } from "@/context/I18nProvider";
import { useGame } from "@/context/GameProvider";

export default function LoadingScreen() {
  const { isLoading } = useAppSelector((state) => state.loading);
  const dispatch = useAppDispatch();
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [minLoadTimeElapsed, setMinLoadTimeElapsed] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const completedRef = useRef(false);

  // These hooks are safe to use because LoadingScreen is inside I18nProvider and GameProvider in layout.tsx
  const { isLoading: isI18nLoading } = useI18n();
  const { loading: isGameLoading, categories } = useGame();

  // Minimum load time to ensure smooth UX (500ms)
  useEffect(() => {
    const minTime = 500;
    const elapsed = Date.now() - startTimeRef.current;
    const remaining = Math.max(0, minTime - elapsed);

    const timer = setTimeout(() => {
      setMinLoadTimeElapsed(true);
    }, remaining);

    return () => clearTimeout(timer);
  }, []);

  // Check font loading
  useEffect(() => {
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready
        .then(() => {
          setFontsLoaded(true);
        })
        .catch(() => {
          // Fallback if fonts API fails
          setFontsLoaded(true);
        });
    } else {
      // Fallback if fonts API not available
      setFontsLoaded(true);
    }
  }, []);

  // Check critical images loading
  useEffect(() => {
    const logoImg = new Image();
    logoImg.src = "/images/logo.svg";

    // Set timeout to prevent hanging if image never loads
    const timeout = setTimeout(() => {
      setImagesLoaded(true);
    }, 2000);

    logoImg.onload = () => {
      clearTimeout(timeout);
      setImagesLoaded(true);
    };
    logoImg.onerror = () => {
      clearTimeout(timeout);
      // Even if image fails, continue loading
      setImagesLoaded(true);
    };
  }, []);

  // Calculate real loading progress based on actual resource loading
  useEffect(() => {
    if (completedRef.current) return;

    const checkLoadingComplete = () => {
      // Calculate progress based on different loading states
      let progress = 0;

      // Step 1: Fonts loaded (25%)
      if (fontsLoaded) progress += 25;

      // Step 2: Images loaded (25%)
      if (imagesLoaded) progress += 25;

      // Step 3: i18n initialized (25%)
      if (!isI18nLoading) progress += 25;

      // Step 4: Game categories loaded (25%)
      // Only wait for categories if they haven't been loaded yet
      // If categories array exists (even if empty), consider it loaded
      if (!isGameLoading || categories.length > 0) progress += 25;

      setLoadingProgress(Math.min(progress, 100));

      // Complete loading when all critical resources are ready AND minimum time has elapsed
      const allResourcesReady =
        fontsLoaded &&
        imagesLoaded &&
        !isI18nLoading &&
        (!isGameLoading || categories.length > 0) &&
        minLoadTimeElapsed;

      if (allResourcesReady) {
        completedRef.current = true;
        // Small delay to ensure smooth transition
        setTimeout(() => {
          dispatch(setInitialLoadComplete());
        }, 200);
      }
    };

    checkLoadingComplete();
  }, [
    fontsLoaded,
    imagesLoaded,
    isI18nLoading,
    isGameLoading,
    categories.length,
    minLoadTimeElapsed,
    dispatch,
  ]);

  // Fallback timeout: if loading takes too long (10s), force complete
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        dispatch(setInitialLoadComplete());
      }
    }, 10000);

    return () => clearTimeout(fallbackTimer);
  }, [dispatch]);

  if (!isLoading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] h-screen w-screen bg-[radial-gradient(circle_at_50%_50%,_#003A81_0%,_#0D131C_30%)] flex flex-col">
      {/* Red Progress Bar at Top */}
      <div className="w-full lg:h-4 h-2 ">
        <div
          className="h-full bg-crimson rounded-r-full transition-all duration-300 ease-out"
          style={{ width: `${loadingProgress}%` }}
        />
      </div>

      {/* Centered Logo and Progress */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex justify-center items-center">
          {/* 777 Logo with Flaming Soccer Ball */}
          <img src="/images/logo.svg" className="h-[6rem]" alt="logo" />

          {/* Loading Percentage */}
        </div>
      </div>
    </div>
  );
}
