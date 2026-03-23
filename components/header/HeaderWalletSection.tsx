"use client";

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { Button } from "../ui";
import { Wallet } from "../ui/icons";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@/context/I18nProvider";
import { useClickOutside } from "@/hooks/useClickOutside";
import {
  getSelectedDisplayCurrency,
  getShowFiatBalance,
  getSelectedFiatCurrency,
} from "@/lib/localStorage-utils";
import { useCurrencyConversion } from "@/hooks/useCurrencyConversion";
import CurrencySelectionModal from "../modals/CurrencySelectionModal";

export const WalletSection: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();
  const { balances, currencies } = useAppSelector((state) => state.wallet);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState(
    getSelectedDisplayCurrency()
  );
  const [showFiat, setShowFiat] = useState(getShowFiatBalance());
  const [selectedFiat, setSelectedFiat] = useState(getSelectedFiatCurrency());
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Helper function to safely convert balance amount to number
  // Handles string/number inputs and ensures we always get a valid finite number
  const toSafeNumber = (value: unknown): number => {
    if (value == null) return 0;
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
  };

  // The active fiat mode: fiat toggle ON and a real fiat selected (not "NONE")
  const isFiatMode = showFiat && selectedFiat !== "NONE";

  // Find the currency metadata for the selected display currency (always a crypto)
  const selectedCurrencyMetadata = useMemo(() => {
    const found = currencies.find(
      (c) => c.currency?.toUpperCase() === displayCurrency.toUpperCase()
    );
    if (found) return found;

    // Fallback to USDT, then first available
    const usdt = currencies.find((c) => c.currency?.toUpperCase() === "USDT");
    if (usdt) return usdt;

    return currencies[0] || null;
  }, [currencies, displayCurrency]);

  // Find the fiat currency metadata (for showing fiat symbol)
  const fiatCurrencyMetadata = useMemo(() => {
    if (!isFiatMode) return null;
    return (
      currencies.find(
        (c) => c.currency?.toUpperCase() === selectedFiat.toUpperCase()
      ) || null
    );
  }, [currencies, selectedFiat, isFiatMode]);

  // Use currency conversion for fiat display
  const { convertToFiat, fetchAllExchangeRates } = useCurrencyConversion(
    isFiatMode ? selectedFiat : "USD"
  );

  // Find the balance for the selected display crypto
  const selectedBalance = useMemo(() => {
    const found = balances.find(
      (b) => b.currency?.toUpperCase() === displayCurrency.toUpperCase()
    );
    return found || null;
  }, [balances, displayCurrency]);

  // Fetch exchange rates when fiat mode is active and selected currency has balance > 0
  useEffect(() => {
    if (isFiatMode) {
      const cryptoAmount = toSafeNumber(selectedBalance?.amount);
      // Only fetch exchange rates if the selected currency has a balance > 0
      if (cryptoAmount > 0) {
        fetchAllExchangeRates();
      }
    }
  }, [isFiatMode, selectedFiat, selectedBalance, fetchAllExchangeRates]);

  // Calculate the displayed balance
  const displayedBalance = useMemo(() => {
    const cryptoAmount = toSafeNumber(selectedBalance?.amount);

    if (isFiatMode) {
      // Convert the selected crypto balance to fiat
      const converted = convertToFiat(displayCurrency, cryptoAmount);
      return converted !== null ? converted : 0;
    }

    return cryptoAmount;
  }, [isFiatMode, selectedBalance, displayCurrency, convertToFiat]);

  // Show fiat symbol when fiat mode is active, otherwise show crypto symbol
  const displayedCurrencyName = isFiatMode
    ? fiatCurrencyMetadata?.currency_symbol || selectedFiat.toUpperCase()
    : selectedCurrencyMetadata?.currency_symbol ||
      selectedCurrencyMetadata?.currency?.toUpperCase() ||
      "USDT";

  // Icon: always show the selected crypto icon
  const currencyIconSrc = useMemo(() => {
    if (selectedCurrencyMetadata?.icon_url) {
      return selectedCurrencyMetadata.icon_url;
    }
    const baseCurrency = (selectedCurrencyMetadata?.currency || "USDT")
      .replace(/\s\d+x/, "")
      .toUpperCase();
    return `/icons/coin-icon/${baseCurrency}.svg`;
  }, [selectedCurrencyMetadata]);

  // Close dropdown when route changes
  useEffect(() => {
    setShowCurrencyDropdown(false);
  }, [pathname]);

  // Stable handler reference for useClickOutside
  const handleClickOutside = useCallback(() => {
    setShowCurrencyDropdown(false);
  }, []);

  // Close dropdown when clicking outside
  useClickOutside(containerRef, {
    handler: handleClickOutside,
    enabled: showCurrencyDropdown,
  });

  const handleToggleDropdown = useCallback(() => {
    setShowCurrencyDropdown((prev) => !prev);
  }, []);

  const handleCloseDropdown = useCallback(() => {
    setShowCurrencyDropdown(false);
  }, []);

  // When user selects a currency from the modal (crypto or fiat change)
  const handleSelectCurrency = useCallback((currency: string) => {
    setDisplayCurrency(currency.toUpperCase());
    // Re-read fiat preferences from localStorage (may have changed)
    setShowFiat(getShowFiatBalance());
    setSelectedFiat(getSelectedFiatCurrency());
  }, []);

  return (
    <div className="flex items-center gap-2">
      {/* Balance display - clickable with visual emphasis */}
      <div className="relative" ref={containerRef}>
        <div
          className={`flex items-center gap-1.5 sm:gap-2 cursor-pointer px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg border transition-all duration-200 ${
            showCurrencyDropdown
              ? "border-[var(--malachite)]/50 bg-[var(--malachite)]/10"
              : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
          }`}
          onClick={handleToggleDropdown}
        >
          <img
            src={currencyIconSrc}
            alt={displayedCurrencyName}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-full"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/icons/coin-icon/USDT.svg";
            }}
          />
          <p
            className={`text-[0.75rem] sm:text-[0.875rem] font-bold transition-colors whitespace-nowrap ${
              showCurrencyDropdown ? "text-[var(--malachite)]" : "text-white"
            }`}
          >
            {displayedBalance.toFixed(2)}{" "}
            <span className="text-[var(--casper)] text-[0.625rem] sm:text-[0.75rem] font-medium">
              {displayedCurrencyName}
            </span>
          </p>
          <ChevronDown
            size={14}
            className={`text-[var(--casper)] transition-transform duration-200 ${
              showCurrencyDropdown ? "rotate-180" : ""
            }`}
          />
        </div>

        {/* Currency Dropdown */}
        {showCurrencyDropdown && (
          <div className="fixed left-2 right-2 top-[60px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 z-[10001]">
            <CurrencySelectionModal
              onClose={handleCloseDropdown}
              onSelectCurrency={handleSelectCurrency}
            />
          </div>
        )}
      </div>
      {/* Wallet Button */}
      <Button
        onClick={() => router.push("/wallet")}
        variant="wallet"
        className="!w-[2.0625rem] !h-[2.0625rem] sm:!w-[7.5rem] md:!w-[9.125rem]"
      >
        <div className="flex items-center gap-1 sm:gap-2">
          <Wallet className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline text-[0.625rem] sm:text-[0.75rem]">
            {t("navigation.wallet")}
          </span>
        </div>
      </Button>
    </div>
  );
};
