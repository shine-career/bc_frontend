"use client";

import { useEffect, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCurrencies } from "@/store/slices/walletSlice";
import { GetCurrenciesQuery } from "@/lib/api";

/**
 * Hook to access and manage currency data with automatic caching
 *
 * Features:
 * - Automatically fetches currencies if cache is expired
 * - Returns cached currencies if available and valid
 * - Provides manual refresh function
 * - Handles loading and error states
 *
 * @param params - Optional query parameters to filter currencies
 * @param autoFetch - Whether to automatically fetch if cache is expired (default: true)
 * @returns Currency data, loading state, error, and refresh function
 */
export const useCurrencies = (
  params?: GetCurrenciesQuery,
  autoFetch: boolean = true
) => {
  const dispatch = useAppDispatch();
  const {
    currencies,
    currenciesCacheTimestamp,
    currenciesError,
    isLoadingCurrencies,
  } = useAppSelector((state) => state.wallet);
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // Check if cache is valid (10 minutes)
  const isCacheValid = useCallback(() => {
    if (!currenciesCacheTimestamp) return false;
    const maxAge = 10 * 60 * 1000; // 10 minutes
    return Date.now() - currenciesCacheTimestamp < maxAge;
  }, [currenciesCacheTimestamp]);

  // Manual refresh function
  const refresh = useCallback(
    (queryParams?: GetCurrenciesQuery) => {
      if (isAuthenticated) {
        dispatch(fetchCurrencies(queryParams || params));
      }
    },
    [dispatch, isAuthenticated, params]
  );

  // Auto-fetch on mount if cache is expired and user is authenticated
  useEffect(() => {
    if (!autoFetch || !isAuthenticated) return;

    // Don't fetch if already loading
    if (isLoadingCurrencies) return;

    // Fetch if no currencies cached or cache is expired
    if (currencies.length === 0 || !isCacheValid()) {
      dispatch(fetchCurrencies(params));
    }
  }, [
    autoFetch,
    isAuthenticated,
    currencies.length,
    isCacheValid,
    isLoadingCurrencies,
    dispatch,
    params,
  ]);

  return {
    currencies,
    isLoading: isLoadingCurrencies,
    error: currenciesError,
    refresh,
    isCacheValid: isCacheValid(),
    cacheTimestamp: currenciesCacheTimestamp,
  };
};

export default useCurrencies;
