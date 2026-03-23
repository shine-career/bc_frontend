"use client";

import React, { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useI18n } from "@/context/I18nProvider";
import { useAppSelector } from "@/store/hooks";
import InfoCircleIcon from "../ui/icons/info-circle";

// Helper function to map currency codes to flag codes
const getFlagCode = (currencyCode: string): string => {
  const mapping: Record<string, string> = {
    USD: "us",
    EUR: "eu",
    GBP: "uk",
    JPY: "jp",
    CNY: "cn",
    BRL: "br",
    PLN: "pl",
    AUD: "au",
    CAD: "ca",
    CHF: "ch",
    INR: "in",
    KRW: "kr",
    MXN: "mx",
    NZD: "nz",
    RUB: "ru",
    SEK: "se",
    SGD: "sg",
    TRY: "tr",
    ZAR: "za",
  };
  return (
    mapping[currencyCode.toUpperCase()] ||
    currencyCode.toLowerCase().slice(0, 2)
  );
};

interface FiatCurrencySelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: string;
  onSelect: (currency: string) => void;
}

const FiatCurrencySelectionModal: React.FC<FiatCurrencySelectionModalProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  onSelect,
}) => {
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  const { currencies } = useAppSelector((state) => state.wallet);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Filter and sort fiat currencies from backend
  const fiatCurrencies = useMemo(() => {
    return currencies
      .filter(
        (currency) =>
          currency.currency_type?.toLowerCase() === "fiat" && currency.is_active
      )
      .sort((a, b) => {
        // Sort by display_order first, then by currency name
        const orderA = a.display_order ?? 9999;
        const orderB = b.display_order ?? 9999;
        if (orderA !== orderB) return orderA - orderB;
        return a.currency.localeCompare(b.currency);
      });
  }, [currencies]);

  if (!isOpen || !mounted) return null;

  const handleSelect = (code: string) => {
    onSelect(code);
    onClose();
  };

  // Get flag icon from backend or fallback
  const getFlagIcon = (currency: (typeof fiatCurrencies)[0]) => {
    if (currency.icon_url) return currency.icon_url;
    const flagCode = getFlagCode(currency.currency);
    return `/icons/flag-icon/${flagCode}.svg`;
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[10002] flex items-center justify-center p-4"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative w-[360px] max-h-[80vh] rounded-[14px] text-white font-montserrat flex flex-col overflow-hidden"
        style={{
          background: "rgba(17, 25, 35, 0.97)",
          boxShadow:
            "0 1px 0 0 rgba(255, 255, 255, 0.16) inset, 0 8px 32px rgba(0, 0, 0, 0.6)",
        }}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between flex-shrink-0">
          <h2 className="text-white text-base font-bold">
            {t("currencySelection.selectFiatCurrency")}
          </h2>
          <div
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white-4 hover:bg-white/10 transition-colors cursor-pointer"
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
            }}
          >
            <X size={14} className="text-[var(--casper)]" />
          </div>
        </div>

        {/* Disclaimer */}
        <div className="px-4 pb-3 flex-shrink-0">
          <div
            className="p-3 flex gap-2 rounded-[12px] items-start"
            style={{ background: "rgba(27, 184, 61, 0.13)" }}
          >
            <InfoCircleIcon
              className="h-5 w-5 flex-shrink-0 mt-0.5"
              color="#1BB83D"
            />
            <p className="font-medium text-[11px] text-white/80 leading-relaxed">
              {t("currencySelection.exchangeRateDisclaimer")}
            </p>
          </div>
        </div>

        {/* Currency List - scrollable */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="flex flex-col gap-0.5">
            {/* None option - default, show crypto balance only */}
            <div
              onClick={() => handleSelect("NONE")}
              className="flex items-center justify-between h-14 px-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#2a3545] flex items-center justify-center flex-shrink-0">
                  <X size={12} className="text-[var(--casper)]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-white text-sm font-bold">
                    {t("currencySelection.none")}
                  </span>
                  <span className="text-[var(--casper)] text-xs">
                    {t("currencySelection.noneDescription")}
                  </span>
                </div>
              </div>
              <div className="flex items-center">
                {selectedCurrency === "NONE" ? (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#2283F6] bg-[#2283F6]">
                    <div className="h-2 w-2 rounded-full bg-white" />
                  </div>
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-[#3a4a5e]" />
                )}
              </div>
            </div>

            {/* Fiat currency items */}
            {fiatCurrencies.map((currency) => (
              <div
                key={currency.currency}
                onClick={() => handleSelect(currency.currency)}
                className="flex items-center justify-between h-14 px-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={getFlagIcon(currency)}
                    alt={currency.currency_name}
                    className="w-6 h-6 rounded"
                    onError={(e) => {
                      // Fallback to a generic flag icon
                      (e.target as HTMLImageElement).src =
                        `/icons/flag-icon/${getFlagCode(currency.currency)}.svg`;
                    }}
                  />
                  <div className="flex flex-col">
                    <span className="text-white text-sm font-bold">
                      {currency.currency_symbol ||
                        currency.currency.toUpperCase()}
                    </span>
                    <span className="text-[var(--casper)] text-xs">
                      {currency.currency_name}
                    </span>
                  </div>
                </div>

                {/* Radio button */}
                <div className="flex items-center">
                  {selectedCurrency === currency.currency ||
                  selectedCurrency === currency.currency_symbol ? (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#2283F6] bg-[#2283F6]">
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-[#3a4a5e]" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Use portal to render at document body level,
  // escaping any parent backdrop-filter / transform containing blocks
  return createPortal(modalContent, document.body);
};

export default FiatCurrencySelectionModal;
