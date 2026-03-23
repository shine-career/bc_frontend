import { useState, useEffect, useCallback } from "react";
import { getExchangeRate, GetExchangeRateData } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

interface ExchangeRateCache {
  [key: string]: {
    rate: string;
    timestamp: number;
  };
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useCurrencyConversion(fiatCurrency: string = "USD") {
  const [exchangeRates, setExchangeRates] = useState<ExchangeRateCache>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { balances } = useAppSelector((state) => state.wallet);

  // Check if cached rate is still valid
  const isCacheValid = useCallback(
    (key: string): boolean => {
      const cached = exchangeRates[key];
      if (!cached) return false;
      return Date.now() - cached.timestamp < CACHE_DURATION;
    },
    [exchangeRates]
  );

  // Fetch exchange rate for a specific crypto to fiat pair
  const fetchExchangeRate = useCallback(
    async (
      fromCurrency: string,
      toCurrency: string
    ): Promise<string | null> => {
      // Skip API call if toCurrency is "NONE" (user selected "Show crypto balance only")
      if (!toCurrency || toCurrency.toUpperCase() === "NONE") {
        return null;
      }

      // Check if the currency has a balance > 0 before fetching
      const balance = balances.find(
        (b) => b.currency.toUpperCase() === fromCurrency.toUpperCase()
      );
      if (balance) {
        const amount =
          typeof balance.amount === "string"
            ? parseFloat(balance.amount)
            : Number(balance.amount);
        // Skip API call if balance is 0 or less (using small epsilon to handle floating point precision)
        if (!Number.isFinite(amount) || amount <= 0.00000001) {
          return null;
        }
      } else {
        // If balance not found, assume it's 0 and skip the API call
        return null;
      }

      const cacheKey = `${fromCurrency}_${toCurrency}`;

      // Return cached rate if valid
      if (isCacheValid(cacheKey)) {
        return exchangeRates[cacheKey].rate;
      }

      try {
        const response = await getExchangeRate({
          from_currency: fromCurrency,
          to_currency: toCurrency,
          rate_type: "crypto_fiat",
        });

        if (response.code === 200 && response.data) {
          const rate = response.data.rate;
          setExchangeRates((prev) => ({
            ...prev,
            [cacheKey]: {
              rate,
              timestamp: Date.now(),
            },
          }));
          return rate;
        }
        return null;
      } catch (err) {
        console.error(
          `Error fetching exchange rate for ${fromCurrency}/${toCurrency}:`,
          err
        );
        return null;
      }
    },
    [exchangeRates, isCacheValid, balances]
  );

  // Fetch all exchange rates for current balances
  const fetchAllExchangeRates = useCallback(async () => {
    // Skip API calls if fiatCurrency is "NONE" (user selected "Show crypto balance only")
    if (
      !fiatCurrency ||
      fiatCurrency.toUpperCase() === "NONE" ||
      balances.length === 0
    ) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get unique currencies from balances, but only those with balance > 0
      const uniqueCurrencies = Array.from(
        new Set(
          balances
            .filter((b) => {
              const amount =
                typeof b.amount === "string"
                  ? parseFloat(b.amount)
                  : Number(b.amount);
              // Use small epsilon to handle floating point precision (e.g., "0.00000000")
              return Number.isFinite(amount) && amount > 0.00000001;
            })
            .map((b) => b.currency.toUpperCase())
        )
      );

      // Skip if no currencies with balance > 0
      if (uniqueCurrencies.length === 0) {
        setIsLoading(false);
        return;
      }

      // Fetch rates for all currencies with balance > 0
      const ratePromises = uniqueCurrencies.map((currency) =>
        fetchExchangeRate(currency, fiatCurrency)
      );

      await Promise.all(ratePromises);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch exchange rates"
      );
    } finally {
      setIsLoading(false);
    }
  }, [fiatCurrency, balances, fetchExchangeRate]);

  // Convert crypto amount to fiat
  const convertToFiat = useCallback(
    (cryptoCurrency: string, cryptoAmount: number): number | null => {
      const cacheKey = `${cryptoCurrency.toUpperCase()}_${fiatCurrency}`;
      const cached = exchangeRates[cacheKey];

      if (!cached) return null;

      const rate = parseFloat(cached.rate);
      return cryptoAmount * rate;
    },
    [exchangeRates, fiatCurrency]
  );

  // Get formatted fiat amount
  const getFormattedFiatAmount = useCallback(
    (cryptoCurrency: string, cryptoAmount: number): string | null => {
      const fiatAmount = convertToFiat(cryptoCurrency, cryptoAmount);
      if (fiatAmount === null) return null;

      return new Intl.NumberFormat("en-US", {
        style: "decimal",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(fiatAmount);
    },
    [convertToFiat]
  );

  return {
    exchangeRates,
    isLoading,
    error,
    fetchExchangeRate,
    fetchAllExchangeRates,
    convertToFiat,
    getFormattedFiatAmount,
  };
}
