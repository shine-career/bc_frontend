"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import ModalContainer from "./ModalContainer";
import { Dropdown } from "@/components/ui";
import { FlatButton } from "@/components/ui";
import CopyIcon from "@/components/ui/icons/copy";
import { useI18n } from "@/context/I18nProvider";
import { useAppSelector } from "@/store/hooks";
import {
  getAddressBooks,
  createAddressBook,
  updateAddressBook,
  deleteAddressBook,
  type AddressBookItem,
  type GetAddressBooksQuery,
} from "@/lib/api/wallet";
import { useToast } from "@/context/ToastProvider";
import { Trash2, Edit2, Plus } from "lucide-react";

interface AddressBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency?: string;
  selectedNetwork?: string;
  onSelectAddress?: (address: string) => void;
}

const AddressBookModal: React.FC<AddressBookModalProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  selectedNetwork,
  onSelectAddress,
}) => {
  const { t } = useI18n();
  const { showSuccess, showError } = useToast();
  const { currencies } = useAppSelector((state) => state.wallet);

  const [addresses, setAddresses] = useState<AddressBookItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterCurrency, setFilterCurrency] = useState(selectedCurrency || "");
  const [filterNetwork, setFilterNetwork] = useState(selectedNetwork || "");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    address: "",
    label: "",
  });

  // Get selected currency data for network filtering
  const selectedCurrencyData = useMemo(() => {
    if (!filterCurrency || !currencies || currencies.length === 0) {
      return null;
    }
    return (
      currencies.find(
        (c) => c.currency.toUpperCase() === filterCurrency.toUpperCase()
      ) || null
    );
  }, [filterCurrency, currencies]);

  // Currency options for filter
  const currencyOptions = useMemo(() => {
    if (!currencies || currencies.length === 0) {
      return [];
    }
    return currencies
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
  }, [currencies]);

  // Network options based on selected currency
  const networkOptions = useMemo(() => {
    if (!selectedCurrencyData || !selectedCurrencyData.supported_networks) {
      return [];
    }
    return selectedCurrencyData.supported_networks.map(
      (networkName: string) => ({
        value: networkName,
        label: networkName,
      })
    );
  }, [selectedCurrencyData]);

  // Fetch addresses when filters change
  useEffect(() => {
    if (isOpen && filterCurrency && filterNetwork) {
      fetchAddresses();
    }
  }, [isOpen, filterCurrency, filterNetwork]);

  // Set initial filters from props
  useEffect(() => {
    if (isOpen && selectedCurrency && selectedNetwork) {
      setFilterCurrency(selectedCurrency);
      setFilterNetwork(selectedNetwork);
    }
  }, [isOpen, selectedCurrency, selectedNetwork]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setIsAdding(false);
      setEditingId(null);
      setFormData({ address: "", label: "" });
      setAddresses([]);
    }
  }, [isOpen]);

  const fetchAddresses = async () => {
    if (!filterCurrency || !filterNetwork) return;

    setIsLoading(true);
    try {
      const query: GetAddressBooksQuery = {
        currency: filterCurrency.toUpperCase(),
        network: filterNetwork,
        is_active: true,
      };
      const response = await getAddressBooks(query);
      if (response.data) {
        setAddresses(response.data.address_books);
      }
    } catch (error: any) {
      showError("Error", error?.message || "Failed to fetch addresses");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setIsAdding(true);
    setFormData({ address: "", label: "" });
  };

  const handleEdit = (address: AddressBookItem) => {
    setEditingId(address.address_book_id);
    setFormData({
      address: address.address,
      label: address.label || "",
    });
    setIsAdding(false);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({ address: "", label: "" });
  };

  const handleSave = async () => {
    if (!formData.address.trim()) {
      showError("Error", t("addressBook.addressRequired"));
      return;
    }
    if (!formData.label.trim()) {
      showError("Error", t("addressBook.nameRequired"));
      return;
    }
    if (!filterCurrency || !filterNetwork) {
      showError("Error", "Please select currency and network");
      return;
    }

    // Check max addresses (5 per network)
    if (isAdding && addresses.length >= 5) {
      showError("Error", t("addressBook.maxAddressesReached"));
      return;
    }

    setIsLoading(true);
    try {
      if (editingId) {
        // Update existing
        await updateAddressBook({
          address_book_id: editingId,
          label: formData.label.trim(),
        });
        showSuccess("Success", t("addressBook.updateAddressSuccess"));
      } else {
        // Create new
        await createAddressBook({
          address: formData.address.trim(),
          currency: filterCurrency.toUpperCase(),
          network: filterNetwork,
          label: formData.label.trim(),
        });
        showSuccess("Success", t("addressBook.addAddressSuccess"));
      }
      await fetchAddresses();
      handleCancel();
    } catch (error: any) {
      showError("Error", error?.message || "Failed to save address");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (addressBookId: string) => {
    if (!confirm(t("addressBook.deleteAddress"))) {
      return;
    }

    setIsLoading(true);
    try {
      await deleteAddressBook({ address_book_id: addressBookId });
      showSuccess("Success", t("addressBook.deleteAddressSuccess"));
      await fetchAddresses();
    } catch (error: any) {
      showError("Error", error?.message || "Failed to delete address");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    showSuccess("Success", "Address copied to clipboard");
  };

  const handleSelectAddress = (address: string) => {
    if (onSelectAddress) {
      onSelectAddress(address);
      onClose();
    }
  };

  const truncateAddress = (
    address: string,
    start: number = 6,
    end: number = 4
  ) => {
    if (address.length <= start + end) return address;
    return `${address.slice(0, start)}...${address.slice(-end)}`;
  };

  // Addresses are already filtered by the API query, so use them directly
  const filteredAddresses = addresses;

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title={t("addressBook.title")}
      size="lg"
      position="responsive"
    >
      <div className="w-full flex flex-col gap-4 p-4 sm:p-6">
        {/* Filters */}
        <div className="grid grid-cols-2 gap-4">
          <Dropdown
            label={t("addressBook.currency")}
            value={filterCurrency}
            options={currencyOptions}
            onChange={(value) => {
              setFilterCurrency(value);
              setFilterNetwork("");
              setAddresses([]);
            }}
          />
          <Dropdown
            label={t("addressBook.network")}
            value={filterNetwork}
            options={networkOptions}
            onChange={setFilterNetwork}
            disabled={!filterCurrency || networkOptions.length === 0}
          />
        </div>

        {/* Content Area */}
        {!filterCurrency || !filterNetwork ? (
          <div className="flex items-center justify-center py-12 text-casper">
            {t("addressBook.currency")} {t("addressBook.network")}
          </div>
        ) : isLoading && addresses.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-casper">
            Loading...
          </div>
        ) : filteredAddresses.length === 0 && !isAdding && !editingId ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-12">
            <img
              src="/images/login-into-banner.png"
              alt="Empty list"
              className="w-32 h-32 mb-4 object-contain"
            />
            <p className="text-white font-bold text-lg mb-2">
              {t("addressBook.emptyList")}
            </p>
            <p className="text-casper text-sm mb-6">
              {t("addressBook.emptyListDescription")}
            </p>
            <button
              onClick={handleAdd}
              className="h-10 px-6 w-full bg-white-4 border-b-[1px] border-ebony-clay border-t-[3px] border-white-29 hover:bg-white-8 rounded-[0.5rem] text-[0.75rem] font-bold text-gallery flex items-center justify-center transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t("addressBook.addAddress")}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Address List */}
            {filteredAddresses.map((address) => (
              <div
                key={address.address_book_id}
                className={cn(
                  "p-4 rounded-[0.75rem] bg-white-4 flex items-center justify-between gap-4",
                  editingId === address.address_book_id && "bg-white-8"
                )}
              >
                {editingId === address.address_book_id ? (
                  /* Edit Form */
                  <div className="flex-1 flex flex-col gap-3">
                    <input
                      value={formData.label}
                      onChange={(e) =>
                        setFormData({ ...formData, label: e.target.value })
                      }
                      placeholder={t("addressBook.addressNamePlaceholder")}
                      className="px-4 h-[47px] bg-white-8 rounded-[0.5rem] text-white font-bold text-[0.75rem]"
                    />
                    <div className="flex gap-2">
                      <FlatButton
                        onClick={handleSave}
                        disabled={isLoading}
                        className="flex-1 h-9 text-[0.75rem]"
                      >
                        {t("addressBook.save")}
                      </FlatButton>
                      <FlatButton
                        onClick={handleCancel}
                        disabled={isLoading}
                        className="flex-1 h-9 text-[0.75rem]"
                      >
                        {t("addressBook.cancel")}
                      </FlatButton>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => handleSelectAddress(address.address)}
                    >
                      <div className="font-bold text-white text-[0.875rem] mb-1">
                        {address.label || "Unnamed"}
                      </div>
                      <div className="text-casper text-[0.75rem] font-medium">
                        {truncateAddress(address.address)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(address.address)}
                        className="p-2 hover:bg-white-8 rounded-[0.5rem] transition-colors"
                        title={t("addressBook.copy")}
                      >
                        <CopyIcon className="w-5 h-5 text-dodger-blue" />
                      </button>
                      <button
                        onClick={() => handleEdit(address)}
                        className="p-2 hover:bg-white-8 rounded-[0.5rem] transition-colors"
                        title={t("addressBook.edit")}
                      >
                        <Edit2 className="w-5 h-5 text-dodger-blue" />
                      </button>
                      <button
                        onClick={() => handleDelete(address.address_book_id)}
                        className="p-2 hover:bg-white-8 rounded-[0.5rem] transition-colors"
                        title={t("addressBook.delete")}
                      >
                        <Trash2 className="w-5 h-5 text-crimson" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Add Form */}
            {isAdding && (
              <div className="p-4 rounded-[0.75rem] bg-white-4 flex flex-col gap-3">
                <input
                  value={formData.label}
                  onChange={(e) =>
                    setFormData({ ...formData, label: e.target.value })
                  }
                  placeholder={t("addressBook.addressNamePlaceholder")}
                  className="px-4 h-[47px] bg-white-8 rounded-[0.5rem] text-white font-bold text-[0.75rem]"
                />
                <input
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder={t("addressBook.addressPlaceholder")}
                  className="px-4 h-[47px] bg-white-8 rounded-[0.5rem] text-white font-bold text-[0.75rem]"
                />
                <div className="text-casper text-[0.75rem] mb-2">
                  {t("addressBook.maxAddressesPerNetwork")}
                </div>
                <div className="flex gap-2">
                  <FlatButton
                    onClick={handleSave}
                    disabled={isLoading}
                    className="flex-1 h-9 text-[0.75rem]"
                  >
                    {t("addressBook.create")}
                  </FlatButton>
                  <FlatButton
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="flex-1 h-9 text-[0.75rem]"
                  >
                    {t("addressBook.cancel")}
                  </FlatButton>
                </div>
              </div>
            )}

            {/* Add Address Button */}
            {!isAdding && !editingId && filteredAddresses.length < 5 && (
              <button
                onClick={handleAdd}
                className="h-10 w-full bg-white-4 border-b-[1px] border-ebony-clay border-t-[3px] border-white-29 hover:bg-white-8 rounded-[0.5rem] text-[0.75rem] font-bold text-gallery flex items-center justify-center transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t("addressBook.addAddress")}
              </button>
            )}
          </div>
        )}
      </div>
    </ModalContainer>
  );
};

export default AddressBookModal;
