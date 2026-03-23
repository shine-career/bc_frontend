import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const WALLET_ENDPOINTS = {
  WALLET: "/api/v1/wallet",
  TRANSACTIONS: "/api/v1/wallet/transactions",
  DEPOSIT: "/api/v1/wallet/deposit",
  WITHDRAW: "/api/v1/wallet/withdraw",
  EXCHANGE_CURRENCY: "/api/v1/wallets/exchange",
  WALLET_BETS: "/api/v1/wallets/bets",
  WALLET_WITHDRAW: "/api/v1/wallets/withdraw",
  DEPOSIT_INFO: "/api/v1/users/deposit/info",
  DEPOSIT_TRANSACTIONS: "/api/v1/users/deposit/transactions",
  DEPOSIT_GENERATE_ADDRESS: "/api/v1/users/deposit/generate-address",
  WALLET_INFO: "/api/v1/wallets/info",
  GET_CURRENCIES: "/api/v1/wallets/get-currencies",
  GET_EXCHANGE_RATE: "/api/v1/wallets/get-exchange-rate",
  GET_ADDRESS_BOOKS: "/api/v1/users/wallet/get-address-books",
  CREATE_ADDRESS_BOOK: "/api/v1/users/wallet/create-address-book",
  UPDATE_ADDRESS_BOOK: "/api/v1/users/wallet/update-address-book",
  DELETE_ADDRESS_BOOK: "/api/v1/users/wallet/delete-address-book",
} as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  walletId: string;
  type: "deposit" | "withdrawal" | "bet" | "win" | "bonus";
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "cancelled";
  description?: string;
  reference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  txId: string;
  currency: string;
  amount: number;
  type: "deposit" | "withdraw" | "exchange";
  status?: string;
  confirmations?: number;
  required_confirmations?: number;
  created_at?: string;
}

export interface FetchTransactionsRequest {
  currency?: string;
}

export interface FetchTransactionsResponse {
  code: number;
  message: string;
  data: WalletTransaction[];
}

export interface WalletBalanceItem {
  currency: string;
  amount: number;
}

export interface WalletAddressItem {
  blockchain: string;
  publicKey: string;
}

export interface WalletInfoResponse {
  code: number;
  message?: string;
  data?: {
    balances: WalletBalanceItem[];
    addresses: WalletAddressItem[];
  };
}

export interface WalletBetItem {
  id: number;
  game: string;
  amount: number;
  currency: string;
  result: "win" | "lose";
}

export interface WalletBetsResponse {
  code: number;
  message?: string;
  data?: WalletBetItem[];
}

export interface GenerateDepositAddressRequest {
  chain: string;
}

export interface GenerateDepositAddressResponse {
  blockchain: string;
  publicKey: string;
}

export interface WithdrawRequest {
  blockchain: string;
  currency: string;
  to: string;
  amount: number;
  withdrawalPassword: string;
}

export interface WithdrawResponse {
  code: number;
  message?: string;
  data?: {
    transaction_id: string;
    status: string;
    amount: string;
    fee: string;
    currency: string;
    blockchain: string;
    tx_hash?: string;
  };
  error_detail?: any;
  request_id?: string;
}

export interface ExchangeCurrencyRequest {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
}

export interface ExchangeCurrencyResponse {
  code: number;
  message: string;
}

export interface NetworkConfig {
  min_deposit?: string;
  min_withdrawal?: string;
  fee?: string;
}

export interface GetCurrenciesQuery {
  currency_type?: string;
  is_deposit_enabled?: boolean;
  is_withdrawal_enabled?: boolean;
}

export interface GetCurrenciesData {
  currency: string;
  currency_symbol: string;
  currency_name: string;
  currency_type?: string;
  decimals: number;
  is_active: boolean;
  is_deposit_enabled: boolean;
  is_withdrawal_enabled: boolean;
  supported_networks: string[];
  min_deposit_amount?: string;
  min_withdrawal_amount?: string;
  icon_url?: string;
  display_order?: number;
}

export interface GetCurrenciesResponseData {
  currencies: GetCurrenciesData[];
  total: number;
  retrieved_at: string;
}

export interface GetCurrenciesResponse {
  code: number;
  message: string;
  data?: GetCurrenciesResponseData;
  error_detail?: any;
  request_id?: string;
}

export interface GetExchangeRateQuery {
  from_currency: string;
  to_currency: string;
  rate_type?: string;
}

export interface GetExchangeRateData {
  currency_pair: string;
  from_currency: string;
  to_currency: string;
  rate: string;
  inverse_rate?: string;
  rate_type: string;
  bid_price?: string;
  ask_price?: string;
  volume_24h?: string;
  price_change_24h?: string;
  high_24h?: string;
  low_24h?: string;
  source?: string;
  last_updated: string;
  valid_until?: string;
  is_active: boolean;
}

export interface GetExchangeRateResponse {
  code: number;
  message: string;
  data?: GetExchangeRateData;
  error_detail?: any;
  request_id?: string;
}

// Address Book Types
export interface AddressBookItem {
  address_book_id: string;
  address: string;
  currency: string;
  network: string;
  label: string | null;
  memo: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface GetAddressBooksQuery {
  currency?: string;
  network?: string;
  is_active?: boolean;
  page?: number;
  limit?: number;
}

export interface GetAddressBooksData {
  address_books: AddressBookItem[];
  pagination: PaginationInfo;
}

export interface GetAddressBooksResponse {
  code: number;
  message: string;
  data?: GetAddressBooksData;
  error_detail?: any;
  request_id?: string;
}

export interface CreateAddressBookRequest {
  address: string;
  currency: string;
  network: string;
  label?: string;
  memo?: string;
}

export interface AddressBookData {
  address_book_id: string;
  user_id: string;
  address: string;
  currency: string;
  network: string;
  label: string | null;
  memo: string | null;
  is_active: boolean;
  created_at: string;
  created_by: string;
}

export interface CreateAddressBookResponse {
  code: number;
  message: string;
  data?: AddressBookData;
  error_detail?: any;
  request_id?: string;
}

export interface UpdateAddressBookRequest {
  address_book_id: string;
  label?: string;
  memo?: string;
  is_active?: boolean;
}

export interface UpdateAddressBookData {
  address_book_id: string;
  user_id: string;
  address: string;
  currency: string;
  network: string;
  label: string | null;
  memo: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateAddressBookResponse {
  code: number;
  message: string;
  data?: UpdateAddressBookData;
  error_detail?: any;
  request_id?: string;
}

export interface DeleteAddressBookQuery {
  address_book_id?: string;
  address?: string;
  currency?: string;
  network?: string;
}

export interface DeletedAddressBookData {
  address_book_id: string;
  address: string;
  currency: string;
  network: string;
  deleted_at: string;
  deleted_by: string;
}

export interface DeleteAddressBookResponse {
  code: number;
  message: string;
  data?: DeletedAddressBookData;
  error_detail?: any;
  request_id?: string;
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function getWallet(): Promise<{ wallet: unknown }> {
  return apiClient.get<{ wallet: unknown }>(WALLET_ENDPOINTS.WALLET);
}

export async function getTransactions(
  params?: Record<string, string | number | boolean>
): Promise<{ transactions: unknown[] }> {
  return apiClient.getWithParams<{ transactions: unknown[] }>(
    WALLET_ENDPOINTS.TRANSACTIONS,
    params
  );
}

export async function fetchTransactions(
  params?: FetchTransactionsRequest
): Promise<FetchTransactionsResponse> {
  return apiClient.getWithParams<FetchTransactionsResponse>(
    WALLET_ENDPOINTS.TRANSACTIONS,
    params?.currency ? { currency: params.currency } : undefined
  );
}

export async function exchangeCurrency(
  data: ExchangeCurrencyRequest
): Promise<ExchangeCurrencyResponse> {
  return apiClient.request<ExchangeCurrencyResponse>(
    WALLET_ENDPOINTS.EXCHANGE_CURRENCY,
    { method: "POST", body: data }
  );
}

export async function getCurrencies(
  params?: GetCurrenciesQuery
): Promise<GetCurrenciesResponse> {
  return apiClient.getWithParams<GetCurrenciesResponse>(
    WALLET_ENDPOINTS.GET_CURRENCIES,
    params as Record<string, string | number | boolean | undefined | null>
  );
}

export async function getExchangeRate(
  params: GetExchangeRateQuery
): Promise<GetExchangeRateResponse> {
  return apiClient.getWithParams<GetExchangeRateResponse>(
    WALLET_ENDPOINTS.GET_EXCHANGE_RATE,
    params as unknown as Record<
      string,
      string | number | boolean | undefined | null
    >
  );
}

// Address Book API Functions
export async function getAddressBooks(
  query?: GetAddressBooksQuery
): Promise<GetAddressBooksResponse> {
  return apiClient.getWithParams<GetAddressBooksResponse>(
    WALLET_ENDPOINTS.GET_ADDRESS_BOOKS,
    query as Record<string, string | number | boolean | undefined | null>
  );
}

export async function createAddressBook(
  data: CreateAddressBookRequest
): Promise<CreateAddressBookResponse> {
  return apiClient.post<CreateAddressBookResponse>(
    WALLET_ENDPOINTS.CREATE_ADDRESS_BOOK,
    data
  );
}

export async function updateAddressBook(
  data: UpdateAddressBookRequest
): Promise<UpdateAddressBookResponse> {
  return apiClient.put<UpdateAddressBookResponse>(
    WALLET_ENDPOINTS.UPDATE_ADDRESS_BOOK,
    data
  );
}

export async function deleteAddressBook(
  query: DeleteAddressBookQuery
): Promise<DeleteAddressBookResponse> {
  return apiClient.deleteWithParams<DeleteAddressBookResponse>(
    WALLET_ENDPOINTS.DELETE_ADDRESS_BOOK,
    query as Record<string, string | number | boolean | undefined | null>
  );
}
