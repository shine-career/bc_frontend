import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  API_BASE_URL,
  API_ENDPOINTS,
  ExchangeCurrencyRequest,
  ExchangeCurrencyResponse,
  FetchTransactionsRequest,
  FetchTransactionsResponse,
  WalletTransaction,
  WalletBetItem,
  WalletBetsResponse,
  WithdrawRequest,
  WithdrawResponse,
  GenerateDepositAddressRequest,
  GenerateDepositAddressResponse,
  GetCurrenciesData,
  GetCurrenciesQuery,
  GetCurrenciesResponse,
  getCurrencies,
} from "../../lib/api";
import { validateJWT } from "../../lib/jwt";
import { apiGet, apiPost } from "../../lib/axios";
import {
  getLocalStorageItem,
  setLocalStorageItem,
  removeLocalStorageItem,
} from "../../lib/localStorage-utils";
import { extractErrorMessage } from "../../lib/error-utils";

// SessionStorage keys
const CURRENCIES_CACHE_KEY = "wallet_currencies_cache";
const CURRENCIES_TIMESTAMP_KEY = "wallet_currencies_timestamp";

// Load currencies from sessionStorage
const loadCurrenciesFromStorage = (): {
  currencies: GetCurrenciesData[];
  timestamp: number | null;
} => {
  if (typeof window === "undefined") {
    return { currencies: [], timestamp: null };
  }

  try {
    const cachedCurrencies = sessionStorage.getItem(CURRENCIES_CACHE_KEY);
    const cachedTimestamp = sessionStorage.getItem(CURRENCIES_TIMESTAMP_KEY);

    if (cachedCurrencies && cachedTimestamp) {
      const currencies = JSON.parse(cachedCurrencies) as GetCurrenciesData[];
      const timestamp = parseInt(cachedTimestamp, 10);

      // Check if cache is still valid (10 minutes)
      if (Date.now() - timestamp < 10 * 60 * 1000) {
        return { currencies, timestamp };
      }
    }
  } catch (error) {
    console.warn("Failed to load currencies from sessionStorage:", error);
  }

  return { currencies: [], timestamp: null };
};

// Save currencies to sessionStorage
const saveCurrenciesToStorage = (
  currencies: GetCurrenciesData[],
  timestamp: number
) => {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(CURRENCIES_CACHE_KEY, JSON.stringify(currencies));
    sessionStorage.setItem(CURRENCIES_TIMESTAMP_KEY, timestamp.toString());
  } catch (error) {
    console.warn("Failed to save currencies to sessionStorage:", error);
  }
};

// Clear currencies from sessionStorage
const clearCurrenciesFromStorage = () => {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(CURRENCIES_CACHE_KEY);
    sessionStorage.removeItem(CURRENCIES_TIMESTAMP_KEY);
  } catch (error) {
    console.warn("Failed to clear currencies from sessionStorage:", error);
  }
};

interface WalletBalanceItem {
  currency: string;
  amount: number;
}
interface WalletAddressItem {
  blockchain: string;
  publicKey: string;
}

interface WalletState {
  balances: WalletBalanceItem[];
  addresses: WalletAddressItem[];
  transactions: WalletTransaction[];
  bets: WalletBetItem[];
  isLoading: boolean;
  error: string | null;
  currencies: GetCurrenciesData[];
  currenciesCacheTimestamp: number | null;
  currenciesError: string | null;
  isLoadingCurrencies: boolean;
}

// Load cached currencies from sessionStorage
const cachedData = loadCurrenciesFromStorage();

const initialState: WalletState = {
  balances: [],
  addresses: [],
  transactions: [],
  bets: [],
  isLoading: false,
  error: null,
  currencies: cachedData.currencies,
  currenciesCacheTimestamp: cachedData.timestamp,
  currenciesError: null,
  isLoadingCurrencies: false,
};

// Axios-based API request function (replacing the old fetch-based one)
const apiRequest = async <T>(
  endpoint: string,
  config: any = {}
): Promise<T> => {
  try {
    const response = await apiGet<T>(endpoint, config);
    return response;
  } catch (error) {
    throw error;
  }
};

// Cache helper functions
const CURRENCY_CACHE_MAX_AGE = 10 * 60 * 1000; // 10 minutes

const isCurrenciesCacheValid = (
  timestamp: number | null,
  maxAge: number = CURRENCY_CACHE_MAX_AGE
): boolean => {
  if (!timestamp) return false;
  return Date.now() - timestamp < maxAge;
};

const shouldFetchCurrencies = (state: WalletState): boolean => {
  // Don't fetch if already loading
  if (state.isLoadingCurrencies) return false;

  // Fetch if no currencies cached
  if (state.currencies.length === 0) return true;

  // Fetch if cache is expired
  return !isCurrenciesCacheValid(state.currenciesCacheTimestamp);
};

// Fetch currencies with caching
export const fetchCurrencies = createAsyncThunk<
  GetCurrenciesResponse,
  GetCurrenciesQuery | undefined,
  { rejectValue: string; state: any }
>("wallet/fetchCurrencies", async (params, { rejectWithValue, getState }) => {
  try {
    const token = (getState() as any).auth.token as string | null;
    if (!token) {
      return rejectWithValue("Not authenticated");
    }

    const response = await getCurrencies(params);
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to fetch currencies"
    );
  }
});

export const fetchWalletInfo = createAsyncThunk<
  {
    code: number;
    message?: string;
    data?: { balances: WalletBalanceItem[]; addresses: WalletAddressItem[] };
  },
  void,
  { rejectValue: string; state: any }
>("wallet/fetchWalletInfo", async (_, { rejectWithValue, getState }) => {
  try {
    const token = (getState() as any).auth.token as string | null;

    // if (!token) throw new Error('Not authenticated')

    // Validate token before making request
    // const tokenValidation = validateJWT(token)
    // if (!tokenValidation.isValid) {
    //   throw new Error(`Invalid token: ${tokenValidation.error}`)
    // }
    // if (tokenValidation.isExpired) {
    //   throw new Error(`Token expired: ${tokenValidation.error}`)
    // }

    // Use new deposit info endpoint
    const response = await apiGet<{
      code: number;
      message?: string;
      data?: { balances: WalletBalanceItem[]; addresses: WalletAddressItem[] };
    }>(API_ENDPOINTS.DEPOSIT_INFO);
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to fetch wallet info"
    );
  }
});

// Fetch last bets
export const fetchWalletBets = createAsyncThunk<
  WalletBetsResponse,
  void,
  { rejectValue: string; state: any }
>("wallet/fetchWalletBets", async (_, { rejectWithValue, getState }) => {
  try {
    const token = (getState() as any).auth.token as string | null;
    if (!token) throw new Error("Not authenticated");
    const response = await apiGet<WalletBetsResponse>(
      API_ENDPOINTS.WALLET_BETS
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to fetch bets"
    );
  }
});

// Withdraw crypto
export const withdrawCrypto = createAsyncThunk<
  WithdrawResponse,
  WithdrawRequest,
  { rejectValue: string; state: any }
>("wallet/withdrawCrypto", async (payload, { rejectWithValue, getState }) => {
  try {
    const token = (getState() as any).auth.token as string | null;
    if (!token) throw new Error("Not authenticated");
    const response = await apiPost<WithdrawResponse>(
      API_ENDPOINTS.WALLET_WITHDRAW,
      payload
    );
    return response;
  } catch (error) {
    const errorMessage = extractErrorMessage(error, "Failed to withdraw");
    return rejectWithValue(errorMessage);
  }
});

// Exchange currency
export const exchangeCurrency = createAsyncThunk<
  ExchangeCurrencyResponse,
  ExchangeCurrencyRequest,
  { rejectValue: string }
>("wallet/exchangeCurrency", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: { token: string } };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const response = await apiPost<ExchangeCurrencyResponse>(
      API_ENDPOINTS.EXCHANGE_CURRENCY,
      payload
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Currency exchange failed"
    );
  }
});

// Fetch transactions
export const fetchTransactions = createAsyncThunk<
  FetchTransactionsResponse,
  FetchTransactionsRequest,
  { rejectValue: string }
>(
  "wallet/fetchTransactions",
  async (payload, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      if (!token) throw new Error("Not authenticated");

      // Use new deposit transactions endpoint
      const queryParam = payload.currency
        ? `?currency=${payload.currency}`
        : "";
      const response = await apiGet<FetchTransactionsResponse>(
        `${API_ENDPOINTS.DEPOSIT_TRANSACTIONS}${queryParam}`
      );
      return response;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch transactions"
      );
    }
  }
);

// Generate deposit address
export const generateDepositAddress = createAsyncThunk<
  { code: number; message?: string; data?: GenerateDepositAddressResponse },
  GenerateDepositAddressRequest,
  { rejectValue: string }
>(
  "wallet/generateDepositAddress",
  async (payload, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;
      if (!token) throw new Error("Not authenticated");

      const response = await apiPost<{
        code: number;
        message?: string;
        data?: GenerateDepositAddressResponse;
      }>(API_ENDPOINTS.DEPOSIT_GENERATE_ADDRESS, payload);
      return response;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : "Failed to generate deposit address"
      );
    }
  }
);

const walletSlice = createSlice({
  name: "wallet",
  initialState,
  reducers: {
    clearWallet(state) {
      state.balances = [];
      state.addresses = [];
      state.transactions = [];
      state.bets = [];
      state.error = null;
      state.isLoading = false;
      // Also clear currencies on wallet clear (logout)
      state.currencies = [];
      state.currenciesCacheTimestamp = null;
      state.currenciesError = null;
      state.isLoadingCurrencies = false;
      clearCurrenciesFromStorage();
    },
    clearCurrenciesCache(state) {
      state.currencies = [];
      state.currenciesCacheTimestamp = null;
      state.currenciesError = null;
      state.isLoadingCurrencies = false;
      clearCurrenciesFromStorage();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWalletInfo.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      // Fetch wallet bets cases
      .addCase(fetchWalletBets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchWalletBets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bets = action.payload.data || [];
      })
      .addCase(fetchWalletBets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to fetch bets";
      })
      // Withdraw cases
      .addCase(withdrawCrypto.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(withdrawCrypto.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(withdrawCrypto.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to withdraw";
      })
      .addCase(fetchWalletInfo.fulfilled, (state, action) => {
        state.isLoading = false;
        state.balances = action.payload.data?.balances || [];
        state.addresses = action.payload.data?.addresses || [];
      })
      .addCase(fetchWalletInfo.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to fetch wallet info";
      })
      // Exchange currency cases
      .addCase(exchangeCurrency.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(exchangeCurrency.fulfilled, (state, action) => {
        state.isLoading = false;
        // Refresh wallet balances after successful exchange
        // The actual balance update will be handled by refetching wallet info
      })
      .addCase(exchangeCurrency.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Currency exchange failed";
      })
      // Fetch transactions cases
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload.data || [];
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to fetch transactions";
      })
      // Generate deposit address cases
      .addCase(generateDepositAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateDepositAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        // Refresh wallet info after generating address
        // The address will be included in the next fetchWalletInfo call
      })
      .addCase(generateDepositAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to generate deposit address";
      })
      // Fetch currencies cases
      .addCase(fetchCurrencies.pending, (state) => {
        state.isLoadingCurrencies = true;
        state.currenciesError = null;
      })
      .addCase(fetchCurrencies.fulfilled, (state, action) => {
        state.isLoadingCurrencies = false;
        state.currencies = action.payload.data?.currencies || [];
        state.currenciesCacheTimestamp = Date.now();
        state.currenciesError = null;
        // Save to sessionStorage
        saveCurrenciesToStorage(
          state.currencies,
          state.currenciesCacheTimestamp
        );
      })
      .addCase(fetchCurrencies.rejected, (state, action) => {
        state.isLoadingCurrencies = false;
        state.currenciesError = action.payload || "Failed to fetch currencies";
      });
  },
});

export const { clearWallet, clearCurrenciesCache } = walletSlice.actions;
export default walletSlice.reducer;
