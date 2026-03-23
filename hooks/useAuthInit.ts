"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchProfile } from "@/store/slices/authSlice";

/**
 * Hook to initialize authentication state on app startup
 * Fetches user profile if token exists but user data is missing
 */
export const useAuthInit = () => {
  const dispatch = useAppDispatch();
  const { token, user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );
  const hasFetched = useRef(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // If we have a token but no user data, and haven't fetched yet, fetch profile
    // Only fetch once per mount
    if (token && !user && !isLoading && !hasFetched.current) {
      hasFetched.current = true;
      dispatch(fetchProfile());
    }
  }, [dispatch, token, user, isLoading]);

  return {
    isInitialized: !token || (token && user) || isLoading,
  };
};

export default useAuthInit;
