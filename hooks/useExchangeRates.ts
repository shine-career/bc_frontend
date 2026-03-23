"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  getExchangeRate,
  GetExchangeRateQuery,
  GetExchangeRateData,
} from "@/lib/api";

interface UseExchangeRateOptions {
  autoFetch?: boolean; // Auto-fetch on mount/param change
  cacheTime?: number; // Cache duration in ms (default: 2 minutes)
}

interface UseExchangeRateReturn {
  exchangeRate: GetExchangeRateData | null;
  isLoading: boolean;
  error: string | null;
  fetchRate: () => Promise<void>;
  clearCache: () => void;
  isCacheValid: boolean;
  lastUpdated: number | null;
}

export const useExchangeRate = (
  fromCurrency: string,
  toCurrency: string,
  rateType?: string,
  options: UseExchangeRateOptions = {}
): UseExchangeRateReturn => {
  const { autoFetch = true, cacheTime = 2 * 60 * 1000 } = options;

  const [exchangeRate, setExchangeRate] = useState<GetExchangeRateData | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const isFetchingRef = useRef(false);

  // Check if cache is valid
  const isCacheValid =
    lastUpdated !== null && Date.now() - lastUpdated < cacheTime;

  // Fetch exchange rate
  const fetchRate = useCallback(async () => {
    // Prevent duplicate requests
    if (isFetchingRef.current) return;

    // Validate required params
    if (!fromCurrency || !toCurrency) {
      setError("from_currency and to_currency are required");
      return;
    }

    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await getExchangeRate({
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate_type: rateType,
      });

      if (response.code === 200 && response.data) {
        setExchangeRate(response.data);
        setLastUpdated(Date.now());
      } else {
        setError(response.message || "Failed to fetch exchange rate");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch exchange rate"
      );
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [fromCurrency, toCurrency, rateType]);

  // Clear cache
  const clearCache = useCallback(() => {
    setExchangeRate(null);
    setLastUpdated(null);
    setError(null);
  }, []);

  // Auto-fetch on mount or when params change
  useEffect(() => {
    if (autoFetch && !isCacheValid && fromCurrency && toCurrency) {
      fetchRate();
    }
  }, [autoFetch, fromCurrency, toCurrency, rateType, isCacheValid, fetchRate]);

  return {
    exchangeRate,
    isLoading,
    error,
    fetchRate,
    clearCache,
    isCacheValid,
    lastUpdated,
  };
};
