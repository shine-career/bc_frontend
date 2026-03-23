"use client";

import React, { useState, useMemo, useEffect } from "react";
import { X, Loader } from "lucide-react";
import { useAppSelector } from "@/store/hooks";
import { useI18n } from "@/context/I18nProvider";
import { useCurrencyConversion } from "@/hooks/useCurrencyConversion";
import {
  getHideZeroBalance,
  setHideZeroBalance,
  getShowFiatBalance,
  setShowFiatBalance,
  getSelectedFiatCurrency,
  setSelectedFiatCurrency,
  getSelectedDisplayCurrency,
  setSelectedDisplayCurrency,
} from "@/lib/localStorage-utils";
import FiatCurrencySelectionModal from "./FiatCurrencySelectionModal";
import { Check } from "lucide-react";

interface CurrencySelectionModalProps {
  onClose: () => void;
  onSelectCurrency?: (currency: string) => void;
}

const CurrencySelectionModal: React.FC<CurrencySelectionModalProps> = ({
  onClose,
  onSelectCurrency,
}) => {
  const { t } = useI18n();
  const { balances, currencies } = useAppSelector((state) => state.wallet);
  const [searchQuery, setSearchQuery] = useState("");
  const [hideZero, setHideZero] = useState(getHideZeroBalance());
  const [showFiat, setShowFiat] = useState(getShowFiatBalance());
  const [selectedFiat, setSelectedFiat] = useState(getSelectedFiatCurrency());
  const [showFiatModal, setShowFiatModal] = useState(false);
  const [selectedDisplay, setSelectedDisplay] = useState(
    getSelectedDisplayCurrency()
  );

  const { isLoading, error, fetchExchangeRate, getFormattedFiatAmount } =
    useCurrencyConversion(selectedFiat);

  // Helper function to safely convert balance amount to number
  // Handles string/number inputs and ensures we always get a valid finite number
  const toSafeNumber = (value: unknown): number => {
    if (value == null) return 0;
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
  };

  // Find the balance for the selected display currency
  const selectedBalance = useMemo(() => {
    const found = balances.find(
      (b) => b.currency.toUpperCase() === selectedDisplay.toUpperCase()
    );
    return found ? toSafeNumber(found.amount) : 0;
  }, [balances, selectedDisplay]);

  // Fetch exchange rate ONLY for the selected currency when fiat display is enabled
  // Skip if selected currency has 0 balance
  useEffect(() => {
    if (showFiat && selectedFiat && selectedFiat.toUpperCase() !== "NONE") {
      // Only fetch if selected currency has balance > 0
      if (selectedBalance > 0.00000001) {
        fetchExchangeRate(selectedDisplay.toUpperCase(), selectedFiat);
      }
    }
  }, [
    showFiat,
    selectedFiat,
    selectedDisplay,
    selectedBalance,
    fetchExchangeRate,
  ]);

  // Merge currencies with balances and filter/sort
  const filteredCurrencies = useMemo(() => {
    // Start with ALL currencies from backend, then merge with user balances
    const merged = currencies
      .filter((currency) => currency.is_active) // Only show active currencies
      .filter((currency) => currency.currency_type !== "fiat") // Exclude fiat currencies
      .map((currency) => {
        const balance = balances.find(
          (b) => b.currency.toUpperCase() === currency.currency.toUpperCase()
        );
        return {
          ...currency,
          amount: toSafeNumber(balance?.amount),
        };
      });

    // Filter by search query
    let filtered = merged;
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.currency.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.currency_name
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          item.currency_symbol.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter zero balances if hideZero is enabled
    if (hideZero) {
      filtered = filtered.filter((item) => item.amount > 0);
    }

    // Sort by display_order first, then by currency name
    return [...filtered].sort((a, b) => {
      const orderA = a.display_order ?? 9999;
      const orderB = b.display_order ?? 9999;
      if (orderA !== orderB) return orderA - orderB;
      return a.currency.localeCompare(b.currency);
    });
  }, [currencies, balances, searchQuery, hideZero]);

  const handleToggleHideZero = () => {
    const newValue = !hideZero;
    setHideZero(newValue);
    setHideZeroBalance(newValue);
  };

  const handleToggleShowFiat = () => {
    const newValue = !showFiat;
    setShowFiat(newValue);
    setShowFiatBalance(newValue);
  };

  const handleSelectFiat = (currency: string) => {
    if (currency === "NONE") {
      // "None" selected - disable fiat display
      setSelectedFiat("NONE");
      setSelectedFiatCurrency("NONE");
      setShowFiat(false);
      setShowFiatBalance(false);
    } else {
      setSelectedFiat(currency);
      setSelectedFiatCurrency(currency);
      // Enable fiat display when a fiat currency is selected
      setShowFiat(true);
      setShowFiatBalance(true);
    }
    // Notify header to refresh its fiat state
    onSelectCurrency?.(selectedDisplay);
  };

  const handleSelectDisplayCurrency = (currency: string) => {
    setSelectedDisplay(currency);
    setSelectedDisplayCurrency(currency);
    onSelectCurrency?.(currency);
  };

  // Get currency icon from backend or fallback
  const getCurrencyIcon = (iconUrl: string | undefined, currency: string) => {
    if (iconUrl) return iconUrl;
    const baseCurrency = currency.replace(/\s\d+x/, ""); // Remove "5x", "8x" suffix
    return `/icons/coin-icon/${baseCurrency.toUpperCase()}.svg`;
  };

  return (
    <>
      <div
        className="w-full sm:w-[340px] max-h-[80vh] sm:max-h-[85vh] rounded-[14px] text-white font-montserrat backdrop-blur-[32px] flex flex-col"
        style={{
          background: "rgba(17, 25, 35, 0.92)",
          boxShadow:
            "0 1px 0 0 rgba(255, 255, 255, 0.16) inset, 0 8px 32px rgba(0, 0, 0, 0.5)",
        }}
      >
        {/* Header */}
        <div className="p-4 flex-shrink-0 flex items-center justify-between">
          <h2 className="text-white text-base font-bold">
            {t("currencySelection.selectCurrency")}
          </h2>
          <div
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white-4 bg-white-4 backdrop-blur-[32px] hover:bg-white-8 transition-colors cursor-pointer"
            style={{
              boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
            }}
          >
            <X size={14} className="text-[var(--casper)]" />
          </div>
        </div>

        {/* Search Input */}
        <div className="px-4 pb-3 flex-shrink-0">
          <div className="glass-input rounded-xl p-1.5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("currencySelection.searchPlaceholder")}
              className="w-full text-gallery bg-transparent text-sm border-none outline-none px-3 py-2 placeholder:text-blue-bayoux"
              style={{ color: "var(--white)" }}
            />
          </div>
        </div>

        {/* Currency List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader className="animate-spin h-6 w-6 text-[var(--casper)]" />
              <span className="ml-2 text-[var(--casper)] text-sm">
                {t("currencySelection.loading")}
              </span>
            </div>
          )}

          {!isLoading && filteredCurrencies.length === 0 && (
            <div className="flex items-center justify-center py-8">
              <span className="text-[var(--casper)] text-sm">
                {t("currencySelection.noCurrencies")}
              </span>
            </div>
          )}

          {!isLoading && filteredCurrencies.length > 0 && (
            <div className="flex flex-col gap-0.5">
              {filteredCurrencies.map((item) => {
                const fiatAmount = showFiat
                  ? getFormattedFiatAmount(item.currency, item.amount)
                  : null;
                const isSelected =
                  selectedDisplay.toUpperCase() === item.currency.toUpperCase();

                return (
                  <div
                    key={item.currency}
                    onClick={() => handleSelectDisplayCurrency(item.currency)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--malachite)]/10 border border-[var(--malachite)]/30"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <img
                        src={getCurrencyIcon(item.icon_url, item.currency)}
                        alt={item.currency_name}
                        className="w-6 h-6 flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/icons/coin-icon/USDT.svg"; // Fallback
                        }}
                      />
                      <span className="text-white text-sm font-medium truncate">
                        {item.currency_symbol || item.currency.toUpperCase()}
                      </span>
                      {isSelected && (
                        <Check
                          size={14}
                          className="text-[var(--malachite)] flex-shrink-0"
                        />
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                      <span className="text-white text-sm font-medium">
                        {item.amount.toFixed(8)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <div className="px-4 py-2 mt-2 rounded-lg bg-red-500/10 border border-red-500/20">
              <span className="text-red-400 text-xs">
                {t("currencySelection.errorLoadingRates")}
              </span>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div
          className="flex-shrink-0 px-4 py-4 rounded-b-[14px]"
          style={{ background: "rgba(11, 16, 23, 0.95)" }}
        >
          <div className="flex flex-col gap-3">
            {/* Hide Zero Balance Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-[var(--casper)] text-sm font-bold">
                {t("currencySelection.hideZeroBalance")}
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  id="hide-zero-toggle"
                  className="sr-only"
                  checked={hideZero}
                  onChange={handleToggleHideZero}
                />
                <label
                  htmlFor="hide-zero-toggle"
                  className={`block w-12 h-6 rounded-full cursor-pointer relative transition-colors ${
                    hideZero ? "bg-[#2283F6]" : "bg-[#2a3545]"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      hideZero ? "translate-x-6" : ""
                    }`}
                  />
                </label>
              </div>
            </div>

            {/* Show Fiat Balance Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[var(--casper)] text-sm font-bold">
                  {t("currencySelection.showFiatBalance")}
                </span>
                {showFiat && (
                  <button
                    onClick={() => setShowFiatModal(true)}
                    className="px-2 py-0.5 rounded border transition-colors"
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      borderColor: "rgba(255, 255, 255, 0.16)",
                    }}
                  >
                    <span className="text-white text-xs font-bold">
                      {selectedFiat}
                    </span>
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  id="show-fiat-toggle"
                  className="sr-only"
                  checked={showFiat}
                  onChange={handleToggleShowFiat}
                />
                <label
                  htmlFor="show-fiat-toggle"
                  className={`block w-12 h-6 rounded-full cursor-pointer relative transition-colors ${
                    showFiat ? "bg-[#2283F6]" : "bg-[#2a3545]"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      showFiat ? "translate-x-6" : ""
                    }`}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fiat Currency Selection Modal */}
      <FiatCurrencySelectionModal
        isOpen={showFiatModal}
        onClose={() => setShowFiatModal(false)}
        selectedCurrency={selectedFiat}
        onSelect={handleSelectFiat}
      />
    </>
  );
};

export default CurrencySelectionModal;
