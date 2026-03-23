import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Dropdown } from "@/components/ui";
import InfoCircleIcon from "@/components/ui/icons/info-circle";
import { TDButton, FlatButton } from "@/components/ui";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  withdrawCrypto,
  fetchCurrencies,
  fetchWalletInfo,
} from "@/store/slices/walletSlice";
import { useToast } from "@/context/ToastProvider";
import { WITHDRAWAL_LIMITS } from "@/constants/wallet";
import AddressBookModal from "@/components/modals/AddressBookModal";
import { extractErrorMessage } from "@/lib/error-utils";

// Map backend network names directly to blockchain names (for withdrawal requests)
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

const Withdraw: React.FC = () => {
  const [selectedCurrencyType, setSelectedCurrencyType] = useState("Crypto");
  const dispatch = useAppDispatch();
  const { addresses, balances, currencies, isLoading } = useAppSelector(
    (state) => state.wallet
  );
  const { showSuccess, showError } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedNetworkValue, setSelectedNetworkValue] = useState("");
  const [selectedCurrencyValue, setSelectedCurrencyValue] = useState("uah");
  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [withdrawalPassword, setWithdrawalPassword] = useState("");
  const [isAddressBookOpen, setIsAddressBookOpen] = useState(false);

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

  // Get crypto currencies from backend, filtered for active and withdrawal-enabled
  const currencyOptions = useMemo(() => {
    if (!currencies || currencies.length === 0) {
      return [];
    }

    // Filter for crypto currencies that are active and withdrawal-enabled
    const cryptoCurrencies = currencies
      .filter(
        (currency) =>
          currency.currency_type?.toLowerCase() !== "fiat" &&
          currency.is_active &&
          currency.is_withdrawal_enabled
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
        <img src="/icons/flag-icon/ua.svg" className="h-6 rounded-[0.25rem]" />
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

  // Computed values
  const selectedCurrencySymbol = selectedCurrency
    ? selectedCurrency.currency.toUpperCase()
    : selectedValue.toUpperCase();
  const availableBalance = useMemo(() => {
    const balance = balances?.find(
      (b) => b.currency.toUpperCase() === selectedCurrencySymbol
    );
    return balance?.amount || 0;
  }, [balances, selectedCurrencySymbol]);

  const withdrawalLimits = WITHDRAWAL_LIMITS[
    selectedCurrencySymbol as keyof typeof WITHDRAWAL_LIMITS
  ] || {
    min: 1,
    max: 1000,
    fee: 0.1,
  };
  const withdrawalFee = withdrawalLimits.fee;
  const maxWithdrawable = Math.max(0, availableBalance - withdrawalFee);
  // Parse amount, handling empty string and invalid values
  const withdrawalAmount = useMemo(() => {
    if (amount === "" || amount === ".") return 0;
    const parsed = parseFloat(amount);
    return isNaN(parsed) ? 0 : parsed;
  }, [amount]);
  const totalDeduction = withdrawalAmount + withdrawalFee;
  const actualReceived = Math.max(0, withdrawalAmount - withdrawalFee);

  // Validation - check if amount is valid number and meets requirements
  const isValidAmount = useMemo(() => {
    // Check if amount is a valid positive number
    if (amount === "" || amount === "." || amount.endsWith(".")) {
      return false;
    }
    if (withdrawalAmount <= 0 || isNaN(withdrawalAmount)) {
      return false;
    }
    // Check minimum amount (use >= for inclusive check)
    if (withdrawalAmount < withdrawalLimits.min) {
      return false;
    }
    // Check maximum amount
    if (withdrawalAmount > withdrawalLimits.max) {
      return false;
    }
    // Check if total deduction (amount + fee) is within available balance
    // Use a small epsilon for floating point comparison
    if (totalDeduction > availableBalance + 0.000001) {
      return false;
    }
    return true;
  }, [amount, withdrawalAmount, withdrawalLimits.min, withdrawalLimits.max, totalDeduction, availableBalance]);
  const isValidAddress = toAddress.trim().length > 0;
  const isValidPassword = withdrawalPassword.trim().length > 0;

  const handleWithdraw = () => {
    if (!isValidAddress) {
      showError("Error", "Please enter a valid destination address");
      return;
    }
    if (!isValidAmount) {
      if (withdrawalAmount < withdrawalLimits.min) {
        showError(
          "Error",
          `Minimum withdrawal amount is ${withdrawalLimits.min} ${selectedCurrencySymbol}`
        );
      } else if (withdrawalAmount > withdrawalLimits.max) {
        showError(
          "Error",
          `Maximum withdrawal amount is ${withdrawalLimits.max} ${selectedCurrencySymbol}`
        );
      } else if (totalDeduction > availableBalance) {
        showError(
          "Error",
          `Insufficient balance. Available: ${availableBalance} ${selectedCurrencySymbol}`
        );
      }
      return;
    }
    if (!isValidPassword) {
      showError("Error", "Please enter your withdrawal password");
      return;
    }

    const blockchain = networkNameToBlockchain(selectedNetworkValue);
    dispatch(
      withdrawCrypto({
        blockchain,
        currency: selectedCurrencySymbol,
        to: toAddress,
        amount: withdrawalAmount,
        withdrawalPassword: withdrawalPassword,
      })
    )
      .unwrap()
      .then(() => {
        showSuccess("Success", "Withdrawal request submitted successfully");
        setAmount("");
        setToAddress("");
        setWithdrawalPassword("");
        // Refresh wallet balances after successful withdrawal
        dispatch(fetchWalletInfo());
      })
      .catch((err: any) => {
        const errorMessage = extractErrorMessage(err, "Withdrawal failed");
        showError("Error", errorMessage);
      });
  };

  const handleQuickAmount = (percentage: number) => {
    const quickAmount =
      percentage === 100
        ? maxWithdrawable
        : (maxWithdrawable * percentage) / 100;
    setAmount(Math.max(0, quickAmount).toFixed(6));
  };

  useEffect(() => {
    const sub = searchParams.get("sub");
    if (sub === "crypto") setSelectedCurrencyType("Crypto");
    if (sub === "fiat") setSelectedCurrencyType("Fiat");
  }, [searchParams]);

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

    // Check if current network is still valid for the selected currency
    const isCurrentNetworkValid = networkOptions.some(
      (option) => option.value === selectedNetworkValue
    );

    // If current network is not valid, reset to first available network
    if (!isCurrentNetworkValid && networkOptions.length > 0) {
      setSelectedNetworkValue(networkOptions[0].value);
    }
  }, [selectedCurrency, networkOptions, selectedNetworkValue]);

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
      <div className="w-full flex flex-col gap-4 space-y-4">
        {/* Withdraw Header */}
        <h1 className="text-lg sm:text-xl hidden lg:block font-bold text-white">
          {selectedCurrencyType === "Crypto" ? "Crypto" : "To replenish"}
        </h1>
        <div className="grid grid-cols-2 gap-4 bg-white-4 rounded-[0.75rem] overflow-hidden p-1 h-11">
          {["Crypto", "Fiat"].map((item, index) => (
            <div
              key={item}
              className={cn(
                "text-[0.875rem] font-bold rounded-[0.5rem] overflow-hidden flex justify-center items-center",
                selectedCurrencyType === item
                  ? "bg-white-13 text-gallery"
                  : "text-casper"
              )}
              onClick={() => handleCurrencyTypeClick(item)}
            >
              {item}
            </div>
          ))}
        </div>

        {selectedCurrencyType === "Crypto" ? (
          <>
            <div className="grid grid-cols-2 gap-4 rounded-[0.75rem] ">
              <Dropdown
                label="Currency"
                value={selectedValue}
                options={currencyOptions}
                onChange={setSelectedValue}
              />
              <Dropdown
                label="Network"
                value={selectedNetworkValue}
                options={networkOptions}
                onChange={setSelectedNetworkValue}
              />
            </div>
            <div className="rounded-[0.75rem] bg-white-4 flex flex-col gap-4">
              <div className="flex justify-between"></div>
            </div>

            <div className="p-4 flex gap-4 rounded-[0.75rem] bg-white-4 flex-col">
              <h2 className="font-bold text-[0.875rem] text-white flex items-center justify-between indent-[1.25rem]">
                Wallet Address{" "}
                <span
                  className="text-dodger-blue cursor-pointer hover:underline"
                  onClick={() => setIsAddressBookOpen(true)}
                >
                  Address book
                </span>
              </h2>
              <input
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                placeholder="Destination address"
                className="px-4 h-[47px] flex items-center bg-white-8 rounded-[0.5rem] text-casper font-bold text-[0.75rem]"
              />
            </div>

            <div className="p-4 flex gap-4 rounded-[0.75rem] bg-white-4 flex-col">
              <h2 className="font-bold text-[0.875rem] text-white flex items-center justify-between indent-[1.25rem]">
                Withdrawal account
                <span>
                  Minimum{" "}
                  <span className="text-crimson">
                    {withdrawalLimits.min} {selectedCurrencySymbol}
                  </span>
                </span>
              </h2>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  // Allow empty string, numbers, and decimal points
                  // Prevent multiple decimal points
                  // Allow: "", "0", "0.", "0.02", ".5", etc.
                  if (value === "" || /^\d*\.?\d*$/.test(value)) {
                    setAmount(value);
                  }
                }}
                onBlur={(e) => {
                  // On blur, clean up the value - remove trailing decimal point
                  const value = e.target.value.trim();
                  if (value === "." || value.endsWith(".")) {
                    setAmount(value.replace(/\.$/, "") || "");
                  }
                }}
                placeholder="Amount"
                className="px-4 h-[47px] flex items-center bg-white-8 rounded-[0.5rem] text-casper font-bold text-[0.75rem]"
              />

              <div className="grid grid-cols-4 h-[47px] items-center  gap-4 font-bold text-[0.75rem]">
                <div
                  onClick={() => handleQuickAmount(withdrawalLimits.min)}
                  className="text-casper text-[0.75rem] font-bold h-full flex items-center justify-center bg-white-8 rounded-[0.5rem] cursor-pointer hover:bg-white-13 transition-colors"
                >
                  Lowest
                </div>
                <div
                  onClick={() => handleQuickAmount(25)}
                  className="text-casper text-[0.75rem] font-bold h-full flex items-center justify-center bg-white-8 rounded-[0.5rem] cursor-pointer hover:bg-white-13 transition-colors"
                >
                  25%
                </div>
                <div
                  onClick={() => handleQuickAmount(50)}
                  className="text-casper text-[0.75rem] font-bold h-full flex items-center justify-center bg-white-8 rounded-[0.5rem] cursor-pointer hover:bg-white-13 transition-colors"
                >
                  50%
                </div>
                <div
                  onClick={() => handleQuickAmount(100)}
                  className="text-casper text-[0.75rem] font-bold h-full flex items-center justify-center bg-white-8 rounded-[0.5rem] cursor-pointer hover:bg-white-13 transition-colors"
                >
                  Max
                </div>
              </div>
            </div>

            <div className="p-4 flex gap-4 rounded-[0.75rem] bg-white-4 flex-col">
              <h2 className="font-bold text-[0.875rem] text-white indent-[1.25rem]">
                Withdrawal Password
              </h2>
              <input
                type="password"
                value={withdrawalPassword}
                onChange={(e) => setWithdrawalPassword(e.target.value)}
                placeholder="Enter your withdrawal password"
                className="px-4 h-[47px] flex items-center bg-white-8 rounded-[0.5rem] text-casper font-bold text-[0.75rem]"
              />
              <div className="text-casper text-[0.75rem]">
                Enter your withdrawal password for security verification.
              </div>
            </div>

            <div className="">
              <span className="font-middle text-casper h-[47px] flex border-b border-white-8 items-center gap-1">
                Available <span className="font-bold text-white"></span>
              </span>
              <div className="flex justify-between py-2 items-center">
                <span className="text-dodger-blue font-medium text-[0.75rem]">
                  Withdraw amount
                </span>
                <span className="text-dodger-blue font-bold text-[0.75rem]">
                  {withdrawalAmount.toFixed(6)} {selectedCurrencySymbol}
                </span>
              </div>
              <div className="flex justify-between py-2 items-center">
                <span className="text-casper font-medium text-[0.75rem] flex items-center gap-1">
                  Handling fee: <InfoCircleIcon className="w-6 h-6" />
                </span>
                <span className="text-white font-bold text-[0.75rem]">
                  {withdrawalFee.toFixed(6)} {selectedCurrencySymbol}
                </span>
              </div>
              <div className="flex justify-between py-2 items-center">
                <span className="text-casper font-medium text-[0.75rem]">
                  You will receive
                </span>
                <span className="text-white font-bold text-[0.75rem]">
                  {actualReceived.toFixed(6)} {selectedCurrencySymbol}
                </span>
              </div>
              {!isValidAmount && withdrawalAmount > 0 && (
                <div className="text-yellow-orange text-[0.75rem] font-medium py-2">
                  {withdrawalAmount < withdrawalLimits.min &&
                    `Minimum withdrawal: ${withdrawalLimits.min} ${selectedCurrencySymbol}`}
                  {withdrawalAmount > withdrawalLimits.max &&
                    `Maximum withdrawal: ${withdrawalLimits.max} ${selectedCurrencySymbol}`}
                  {totalDeduction > availableBalance &&
                    "Insufficient balance (including fees)"}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <FlatButton
                onClick={handleWithdraw}
                disabled={
                  !isValidAmount ||
                  !isValidAddress ||
                  !isValidPassword ||
                  isLoading
                }
                className={`h-9 w-full text-[0.75rem] font-bold text-gallery ${!isValidAmount || !isValidAddress || !isValidPassword || isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isLoading ? "Processing..." : "Withdraw money"}
              </FlatButton>
              <div className="font-medium text-[0.875rem] flex gap-2 text-white items-center">
                <InfoCircleIcon className="h-6 w-6" color="var(--malachite)" />
                Please set a fund password
              </div>

              <div className="p-4  rounded-[0.75rem] items-center font-medium text-[0.875rem]  text-white bg-[var(--malachite)21]">
                For security reasons, larger or suspicious withdrawals may take
                1-6 hours to review. Thank you for your patience!
              </div>
            </div>
          </>
        ) : (
          <>
            <Dropdown
              label="Currency"
              value={selectedCurrencyValue}
              options={currencyOptions1}
              onChange={setSelectedCurrencyValue}
            />
            <div className="rounded-[0.75rem] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[0.875rem] font-bold text-white">
                Replenishment method
              </h2>
              <div className="bg-mirage rounded-[0.75rem] h-[48px] p-[6px] grid items-center  grid-cols-[auto_auto_56px] pl-2">
                <div className="flex justify-center items-center">
                  <img
                    src="/images/wallets/transak.png"
                    alt="transak"
                    className="h-6"
                  />
                </div>
                <div className="font-medium text-[0.75rem] text-dodger-blue">
                  Transak
                </div>
                <div className="text-polo-blue text-[0.75rem] font-bold">
                  10-99999
                </div>
              </div>
            </div>
            <div className="rounded-[0.75rem] overflow-hidden p-4 bg-white-4 flex flex-col gap-2">
              <h2 className="text-[0.875rem] text-gallery font-bold">
                No cryptocurrency?
              </h2>
              <p className="text-[0.875rem] text-casper">
                Follow these simple steps and the funds will be automatically
                transferred to your wallet as shown below.
              </p>
            </div>
            <div className="rounded-[0.75rem] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[0.875rem] text-gallery font-bold">
                Networks
              </h2>
              <div className="rounded-[0.75rem] overflow-hidden bg-white-8 p-1 flex justify-between">
                <div className="h-9 w-[148px] px-3 bg-white-13 rounded-[0.75rem] items-center gap-2 flex">
                  <img
                    src="/icons/coin-icon/USDT.svg"
                    className="h-6 w-6"
                    alt="usdt"
                  />
                  <span className="text-[0.875rem] font-bold text-gallery">
                    Tether
                  </span>
                  <span className="text-[0.875rem] font-bold text-casper">
                    USDT
                  </span>
                </div>
                <div className="flex justify-end  font-bold text-[0.875rem] text-white uppercase items-center">
                  tron
                </div>
              </div>
            </div>
            <div className="rounded-[0.75rem] overflow-hidden p-4 bg-white-4 flex flex-col gap-4">
              <h2 className="text-[0.875rem] text-gallery font-bold">
                Purchase amount
              </h2>
              <div className="rounded-[0.75rem] overflow-hidden bg-white-8 p-1 flex justify-between">
                <div className="h-9  px-3 bg-white-13 rounded-[0.75rem] items-center gap-2 flex">
                  <img
                    src="/icons/coin-icon/USDT.svg"
                    className="h-6 w-6"
                    alt="usdt"
                  />
                  <span className="text-[0.875rem] font-bold text-gallery">
                    0
                  </span>
                </div>
                <div className="flex justify-end  font-bold text-[0.875rem] text-white gap-1 items-center">
                  pay <span className="text-malachite">+0</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 font-medium text-white text-[0.875rem] py-4">
              Minimum purchase amount{" "}
              <span className="text-dodger-blue">10 USDT</span>
            </div>
            <TDButton
              onClick={() => {}}
              className="h-[41px] w-full text-[0.875rem] text-gallery"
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
      <AddressBookModal
        isOpen={isAddressBookOpen}
        onClose={() => setIsAddressBookOpen(false)}
        selectedCurrency={selectedCurrencySymbol}
        selectedNetwork={selectedNetworkValue}
        onSelectAddress={(address) => {
          setToAddress(address);
          setIsAddressBookOpen(false);
        }}
      />
    </div>
  );
};

export default Withdraw;
