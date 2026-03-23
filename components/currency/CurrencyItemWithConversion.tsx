"use client";

import React, { useEffect, useMemo } from "react";
import { GetCurrenciesData } from "@/lib/api";
import { useCurrencyConversion } from "@/hooks/useCurrencyConversion";

interface CurrencyItemWithConversionProps {
  currency: GetCurrenciesData;
  balance: number;
  isSelected?: boolean;
  onClick?: () => void;
  showFiatConversion?: boolean;
  fiatCurrency?: string;
  className?: string;
}

export const CurrencyItemWithConversion: React.FC<
  CurrencyItemWithConversionProps
> = ({
  currency,
  balance,
  isSelected = false,
  onClick,
  showFiatConversion = false,
  fiatCurrency = "USD",
  className,
}) => {
  const isFiat = currency.currency_type?.toLowerCase() === "fiat";

  // Only convert if showing fiat conversion, currency is not already fiat, and fiatCurrency is not "NONE"
  const shouldConvert =
    showFiatConversion &&
    !isFiat &&
    balance > 0 &&
    fiatCurrency &&
    fiatCurrency.toUpperCase() !== "NONE";

  // Use the conversion hook with the target fiat currency
  const { getFormattedFiatAmount, fetchExchangeRate, isLoading } =
    useCurrencyConversion(fiatCurrency);

  // Fetch the exchange rate when conversion is needed
  useEffect(() => {
    if (shouldConvert) {
      fetchExchangeRate(currency.currency.toUpperCase(), fiatCurrency);
    }
  }, [shouldConvert, currency.currency, fiatCurrency, fetchExchangeRate]);

  const fiatDisplay = useMemo(() => {
    if (!shouldConvert || isLoading) return null;
    return getFormattedFiatAmount(currency.currency.toUpperCase(), balance);
  }, [
    shouldConvert,
    isLoading,
    getFormattedFiatAmount,
    currency.currency,
    balance,
  ]);

  const currencyUpper = currency.currency.toUpperCase();
  const iconSrc = currency.icon_url || `/icons/coin-icon/${currencyUpper}.svg`;

  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
        isSelected
          ? "bg-[var(--malachite)]/10 border border-[var(--malachite)]/30"
          : "hover:bg-white/5"
      } ${className ?? ""}`}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <img
          src={iconSrc}
          alt={currency.currency_name}
          className="w-6 h-6 flex-shrink-0 rounded-full"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/icons/coin-icon/USDT.svg";
          }}
        />
        <span className="text-white text-sm font-medium truncate">
          {currency.currency_symbol || currencyUpper}
        </span>
      </div>

      <div className="flex flex-col items-end">
        <span className="text-white text-sm font-medium">
          {balance.toFixed(currency.decimals ?? 2)}
        </span>
        {fiatDisplay && (
          <span className="text-[var(--casper)] text-xs">
            ≈ {fiatDisplay} {fiatCurrency}
          </span>
        )}
      </div>
    </div>
  );
};

export default CurrencyItemWithConversion;
