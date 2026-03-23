import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Dropdown } from "@/components/ui";
import CopyIcon from "@/components/ui/icons/copy";
import InfoCircleIcon from "@/components/ui/icons/info-circle";
import { TDButton } from "@/components/ui";
import { useI18n } from "@/context/I18nProvider";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchWalletInfo, fetchCurrencies } from "@/store/slices/walletSlice";
import { QRCodeCanvas } from "qrcode.react";
// Map backend network names directly to blockchain names (for address lookup)
const networkNameToBlockchain = (networkName: string): string => {
  const normalized = networkName.toUpperCase();
  switch (normalized) {
    case "ERC20":
    case "ERC":
    case "ETHEREUM":
      return "Ethereum";
    case "TRC20":
    case "TRC":
    case "TRON":
      return "Tron";
    case "BEP20":
    case "BSC":
    case "BNB":
      return "BNB";
    case "TON":
      return "TON";
    case "BITCOIN":
    case "BTC":
      return "Bitcoin";
    case "SOLANA":
    case "SOL":
      return "Solana";
    default:
      // Fallback: capitalize first letter
      return (
        networkName.charAt(0).toUpperCase() + networkName.slice(1).toLowerCase()
      );
  }
};

const Deposit: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const {
    addresses,
    balances,
    currencies,
    isLoading,
    error,
    isLoadingCurrencies,
  } = useAppSelector((state) => state.wallet);
  const [selectedCurrencyType, setSelectedCurrencyType] = useState("Crypto");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedNetworkValue, setSelectedNetworkValue] = useState("");
  const [selectedCurrencyValue, setSelectedCurrencyValue] = useState("uah");

  // Get selected currency data for network filtering
  const selectedCurrency = useMemo(() => {
    if (!selectedValue || !currencies || currencies.length === 0) {
      return null;
    }
    return (
      currencies.find(
        (c) => c.currency.toLowerCase() === selectedValue.toLowerCase()
      ) || null
    );
  }, [selectedValue, currencies]);

  // Get crypto currencies from backend, filtered for active and deposit-enabled
  const currencyOptions = useMemo(() => {
    if (!currencies || currencies.length === 0) {
      return [];
    }

    // Filter for crypto currencies that are active and deposit-enabled
    const cryptoCurrencies = currencies
      .filter(
        (currency) =>
          currency.currency_type?.toLowerCase() !== "fiat" &&
          currency.is_active &&
          currency.is_deposit_enabled
      )
      .map((currency) => {
        const currencyUpper = currency.currency.toUpperCase();
        const iconSrc =
          currency.icon_url || `/icons/coin-icon/${currencyUpper}.svg`;
        return {
          value: currency.currency.toLowerCase(),
          label: currency.currency_symbol || currencyUpper,
          icon: <img src={iconSrc} alt={currency.currency} />,
        };
      })
      .sort((a, b) => {
        const currencyA = currencies.find(
          (c) => c.currency.toLowerCase() === a.value
        );
        const currencyB = currencies.find(
          (c) => c.currency.toLowerCase() === b.value
        );
        const orderA = currencyA?.display_order ?? 9999;
        const orderB = currencyB?.display_order ?? 9999;
        if (orderA !== orderB) return orderA - orderB;
        return a.label.localeCompare(b.label);
      });

    return cryptoCurrencies;
  }, [currencies]);

  const currencyOptions1 = [
    {
      value: "uah",
      label: "UAH",
      icon: (
        <img
          src="/icons/flag-icon/ua.svg"
          alt=""
          className="h-6 rounded-[4px]"
        />
      ),
    },
  ];

  // Network options filtered based on selected currency's supported_networks
  // Uses network names directly from backend without hardcoded mappings
  const networkOptions = useMemo(() => {
    if (!selectedCurrency || !selectedCurrency.supported_networks) {
      return [];
    }

    // Get supported networks from selected currency
    const supportedNetworks = selectedCurrency.supported_networks;
    if (!Array.isArray(supportedNetworks) || supportedNetworks.length === 0) {
      return [];
    }

    // Create options directly from network names (no intermediate mapping)
    // Store network name as value for direct lookup
    const options = supportedNetworks.map((networkName: string) => ({
      value: networkName, // Use network name directly as value
      label: networkName, // Display network name as label
      // No icon property - network dropdown should not show icons
    }));

    // Sort alphabetically for consistency
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }, [selectedCurrency]);

  useEffect(() => {
    const sub = searchParams.get("sub");
    if (sub === "crypto") setSelectedCurrencyType("Crypto");
    if (sub === "fiat") setSelectedCurrencyType("Fiat");
  }, [searchParams]);

  // Optimize data fetching - only fetch if not already loaded
  useEffect(() => {
    // Only fetch wallet info if addresses or balances are missing
    if (!addresses || addresses.length === 0) {
      dispatch(fetchWalletInfo());
    }
  }, [dispatch, addresses, balances]);

  // Fetch currencies if not already loaded or cache expired
  useEffect(() => {
    if (!currencies || currencies.length === 0) {
      dispatch(fetchCurrencies());
    }
  }, [dispatch, currencies]);

  // Update selected currency when data is loaded
  useEffect(() => {
    if (currencyOptions.length > 0 && selectedValue === "") {
      setSelectedValue(currencyOptions[0].value);
    }
  }, [currencyOptions, selectedValue]);

  // Update selected network when options are loaded
  useEffect(() => {
    if (networkOptions.length > 0 && selectedNetworkValue === "") {
      setSelectedNetworkValue(networkOptions[0].value);
    }
  }, [networkOptions, selectedNetworkValue]);

  // Reset network selection when currency changes and current network is invalid
  useEffect(() => {
    if (!selectedCurrency || networkOptions.length === 0) {
      return;
    }

    // Check if current selected network is still valid for the new currency
    const isValidNetwork = networkOptions.some(
      (opt) => opt.value === selectedNetworkValue
    );

    if (!isValidNetwork && selectedNetworkValue !== "") {
      // Reset to first available network
      setSelectedNetworkValue(networkOptions[0].value);
    }
  }, [selectedCurrency, networkOptions, selectedNetworkValue]);

  // Derive blockchain from selected network name (from backend)
  const selectedBlockchain = selectedNetworkValue
    ? networkNameToBlockchain(selectedNetworkValue)
    : null;

  // Find address matching the selected blockchain
  const selectedPublicKey =
    !addresses || addresses.length === 0 || !selectedBlockchain
      ? ""
      : addresses.find(
          (a) =>
            a.blockchain?.toLowerCase() === selectedBlockchain.toLowerCase()
        )?.publicKey || "";

  // Removed empty useEffect to prevent unnecessary re-renders
  // Debug logging can be added conditionally if needed

  // Simple find operation - balances array is typically small, so useMemo is unnecessary
  const selectedFiatBalance = (() => {
    const code = selectedCurrencyValue?.toUpperCase();
    const item = balances?.find((b) => b.currency?.toUpperCase() === code);
    return item?.amount ?? 0;
  })();

  const handleCopy = async () => {
    if (!selectedPublicKey) return;
    try {
      await navigator.clipboard.writeText(selectedPublicKey);
    } catch {}
  };

  const handleCurrencyTypeClick = (gameType: string) => {
    setSelectedCurrencyType(gameType);
    const params = new URLSearchParams(searchParams.toString());
    const value = gameType === "Crypto" ? "crypto" : "fiat";
    params.set("sub", value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const paymentMethods = [
    {
      icon: "/images/wallets/visa.png",
      alt: "visa",
    },
    {
      icon: "/images/wallets/apay.png",
      alt: "Apple Pay",
    },
    {
      icon: "/images/wallets/mc.png",
      alt: "mc",
    },
    {
      icon: "/images/wallets/gpay.png",
      alt: "gpay",
    },
  ];

  return (
    <div className=" [@media(max-width:660px)]:w-full">
      <div className="w-full flex flex-col gap-4">
        {/* Deposit Header */}
        <h1 className="text-lg sm:text-xl font-bold text-white hidden lg:block">
          {selectedCurrencyType === "Crypto" ? "Deposit" : "To replenish"}
        </h1>
        <div className="grid grid-cols-2 gap-4 bg-white-4 rounded-[12px] overflow-hidden p-1 h-11">
          {[
            { label: "crypto", key: "Crypto" },
            { label: "fiat", key: "Fiat" },
          ].map((item, index) => (
            <div
              key={item.key}
              className={cn(
                "text-[14px] font-bold rounded-[8px] overflow-hidden flex justify-center items-center",
                selectedCurrencyType === item.key
                  ? "bg-white-13 text-gallery"
                  : "text-casper"
              )}
              onClick={() => handleCurrencyTypeClick(item.key)}
            >
              {t(`wallet.${item.label}`)}
            </div>
          ))}
        </div>

        {selectedCurrencyType === "Crypto" ? (
          <>
            <div className="grid grid-cols-2 gap-4 rounded-[12px] ">
              <Dropdown
                label={t("wallet.currency")}
                value={selectedValue}
                options={currencyOptions}
                onChange={setSelectedValue}
              />
              <Dropdown
                label={t("wallet.network")}
                value={selectedNetworkValue}
                options={networkOptions}
                onChange={setSelectedNetworkValue}
              />
            </div>

            <div className="p-2 grid grid-cols-1 sm:grid-cols-[150px_auto] gap-4 rounded-[12px] bg-white-4">
              <div className="rounded-[8px] p-2 mx-auto bg-white flex items-center justify-center">
                {/* Simple QR code generated via Google Chart API without extra deps */}
                {selectedPublicKey ? (
                  <QRCodeCanvas
                    value={selectedPublicKey}
                    size={125}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="H" // Error correction level: L, M, Q, H
                  />
                ) : (
                  <div className="w-[125px] h-[125px] flex items-center justify-center text-casper text-xs text-center">
                    {t("wallet.noAddresses")}
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-between w-full gap-2">
                <h2 className="font-bold text-[1rem] text-white">
                  {t("wallet.address")}
                </h2>
                <div className="bg-white-8 rounded-[8px] w-full min-h-[62px] flex justify-center items-center">
                  <span className="text-casper font-bold break-all p-2 text-[.8rem]">
                    {isLoading
                      ? t("app.loading")
                      : error
                        ? `Error: ${error}`
                        : selectedPublicKey || t("wallet.noAddresses")}
                  </span>
                </div>
                {selectedPublicKey && (
                  <button
                    onClick={handleCopy}
                    disabled={!selectedPublicKey}
                    className="flex bg-white-13 justify-center text-casper text-[1rem] font-bold items-center rounded-[12px] gap-1 h-[48px] w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CopyIcon />
                    <span>{t("wallet.copy")}</span>
                  </button>
                )}
              </div>
            </div>
            <div className="p-2 flex gap-2 rounded-[12px] items-center bg-[#1BB83D21] pl-2">
              <InfoCircleIcon className="h-6 w-6" color="#1BB83D" />
              <p className="font-medium text-[14px] w-[90%] text-white">
                <span>{t("wallet.noticeUsdt")}</span>
              </p>
            </div>
          </>
        ) : (
          <>
            <Dropdown
              label={t("wallet.currency")}
              value={selectedCurrencyValue}
              options={currencyOptions1}
              onChange={setSelectedCurrencyValue}
            />
            <div className="rounded-[12px] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[14px] font-bold text-white">
                <span>{t("wallet.relenishmentMethod")}</span>
              </h2>
              <div className="text-[12px] text-casper font-bold">
                Available: {selectedFiatBalance}{" "}
                {selectedCurrencyValue.toUpperCase()}
              </div>
              <div className="bg-mirage rounded-[12px] h-[48px] p-[6px] grid items-center  grid-cols-[auto_auto_56px] pl-2">
                <div className="flex justify-center items-center">
                  <img
                    src="/images/wallets/transak.png"
                    alt="transak"
                    className="h-6"
                  />
                </div>
                <div className="font-medium text-[12px] text-dodger-blue">
                  Transak
                </div>
                <div className="text-polo-blue text-[12px] font-bold">
                  10-99999
                </div>
              </div>
            </div>
            <div className="rounded-[12px] overflow-hidden p-4 bg-white-4 flex flex-col gap-2">
              <h2 className="text-[14px] text-gallery font-bold">
                {t("wallet.noCurrency")}?
              </h2>
              <p className="text-[14px] text-casper">
                {t("wallet.relenishmentMethodDescription")}
              </p>
            </div>
            <div className="rounded-[12px] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[14px] text-gallery font-bold">Networks</h2>
              <div className="rounded-[12px] overflow-hidden bg-white-8 p-1 flex justify-between">
                <div className="h-9 w-[148px] px-3 bg-white-13 rounded-[12px] items-center gap-2 flex">
                  <img
                    src="/icons/coin-icon/USDT.svg"
                    className="h-6 w-6"
                    alt="usdt"
                  />
                  <span className="text-[14px] font-bold text-gallery">
                    Tether
                  </span>
                  <span className="text-[14px] font-bold text-casper">
                    USDT
                  </span>
                </div>
                <div className="flex justify-end  font-bold text-[14px] text-white uppercase items-center">
                  tron
                </div>
              </div>
            </div>
            <div className="rounded-[12px] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[14px] text-gallery font-bold">
                Purchase amount
              </h2>
              <div className="rounded-[12px] overflow-hidden bg-white-8 p-1 flex justify-between">
                <div className="h-9  px-3 bg-white-13 rounded-[12px] items-center gap-2 flex">
                  <img
                    src="/icons/coin-icon/USDT.svg"
                    className="h-6 w-6"
                    alt="usdt"
                  />
                  <span className="text-[14px] font-bold text-gallery">0</span>
                </div>
                <div className="flex justify-end  font-bold text-[14px] text-white gap-1 items-center">
                  pay{" "}
                  <span className="text-malachite">+{selectedFiatBalance}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 font-medium text-white text-[14px] py-4">
              Minimum purchase amount{" "}
              <span className="text-dodger-blue">10 USDT</span>
            </div>
            <TDButton
              onClick={() => {}}
              className="h-[41px] w-full text-[14px] text-gallery"
              type="blue"
            >
              Top up now
            </TDButton>
            <div className="flex gap-4 justify-center items-center">
              {paymentMethods.map((paymentMethod) => (
                <img
                  key={paymentMethod.alt}
                  src={paymentMethod.icon}
                  className="lg:h-8 h-[25.5px]"
                  alt={paymentMethod.alt}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Deposit;
