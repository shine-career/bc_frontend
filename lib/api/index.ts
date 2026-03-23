/**
 * API 统一入口
 * - apiService: 请求客户端 + 各模块 API 的聚合
 * - 类型从各模块 re-export，便于从 @/lib/api 单点引用
 */

import { apiClient } from "./client";
import * as authApi from "./auth";
import * as profileApi from "./profile";
import * as walletApi from "./wallet";
import * as gamesApi from "./games";
import * as promotionsApi from "./promotions";
import * as supportApi from "./support";
import { REFERRAL_ENDPOINTS } from "./referral";
import { METAMASK_ENDPOINTS } from "./metamask";
import { TRUSTWALLET_ENDPOINTS } from "./trustwallet";
import { TON_ENDPOINTS } from "./ton";

// ---------------------------------------------------------------------------
// apiService 聚合（保持与旧 lib/api 兼容）
// ---------------------------------------------------------------------------

export const apiService = {
  get: apiClient.get.bind(apiClient),
  post: apiClient.post.bind(apiClient),
  put: apiClient.put.bind(apiClient),
  setAuthToken: apiClient.setAuthToken.bind(apiClient),
  removeAuthToken: apiClient.removeAuthToken.bind(apiClient),

  signup: authApi.signup,
  login: authApi.login,
  logout: authApi.logout,
  refreshToken: authApi.refreshToken,
  forgotPassword: authApi.forgotPassword,
  resetPassword: authApi.resetPassword,

  getProfile: profileApi.getProfile,
  updateProfile: profileApi.updateProfile,
  verifyEmailCode: profileApi.verifyEmailCode,

  getWallet: walletApi.getWallet,
  getTransactions: walletApi.getTransactions,
  fetchTransactions: walletApi.fetchTransactions,
  exchangeCurrency: walletApi.exchangeCurrency,
  getCurrencies: walletApi.getCurrencies,
  getExchangeRate: walletApi.getExchangeRate,
  getAddressBooks: walletApi.getAddressBooks,
  createAddressBook: walletApi.createAddressBook,
  updateAddressBook: walletApi.updateAddressBook,
  deleteAddressBook: walletApi.deleteAddressBook,

  getGames: gamesApi.getGames,
  getGameProviders: gamesApi.getGameProviders,
  getGameCategories: gamesApi.getGameCategories,
  getGamesByCategory: gamesApi.getGamesByCategory,
  placeBet: gamesApi.placeBet,
  getBetHistory: gamesApi.getBetHistory,

  getPromotions: promotionsApi.getPromotions,
  claimBonus: promotionsApi.claimBonus,

  getTickets: supportApi.getTickets,
  createTicket: supportApi.createTicket,
};

// ---------------------------------------------------------------------------
// 聚合所有端点（保持向后兼容）
// ---------------------------------------------------------------------------

export const API_ENDPOINTS = {
  // Authentication
  SIGNUP: authApi.AUTH_ENDPOINTS.SIGNUP,
  LOGIN: authApi.AUTH_ENDPOINTS.LOGIN,
  LOGOUT: authApi.AUTH_ENDPOINTS.LOGOUT,
  REFRESH_TOKEN: authApi.AUTH_ENDPOINTS.REFRESH_TOKEN,
  FORGOT_PASSWORD: authApi.AUTH_ENDPOINTS.FORGOT_PASSWORD,
  RESET_PASSWORD: authApi.AUTH_ENDPOINTS.RESET_PASSWORD,
  GOOGLE_OAUTH_CALLBACK: authApi.AUTH_ENDPOINTS.GOOGLE_OAUTH_CALLBACK,
  AUTH_ME: authApi.AUTH_ENDPOINTS.AUTH_ME,
  AUTH_LOGOUT: authApi.AUTH_ENDPOINTS.AUTH_LOGOUT,
  GOOGLE_OAUTH: "/api/v1/users/auth/google", // OAuth endpoint

  // User Profile
  PROFILE: profileApi.PROFILE_ENDPOINTS.PROFILE,
  UPDATE_PROFILE: profileApi.PROFILE_ENDPOINTS.UPDATE_PROFILE,
  VERIFY_EMAIL_CODE: profileApi.PROFILE_ENDPOINTS.VERIFY_EMAIL_CODE,
  SET_TELEGRAM: profileApi.PROFILE_ENDPOINTS.SET_TELEGRAM,
  SET_WITHDRAW_PASSWORD: profileApi.PROFILE_ENDPOINTS.SET_WITHDRAW_PASSWORD,
  SET_AVATAR: profileApi.PROFILE_ENDPOINTS.SET_AVATAR,
  VERIFY_EMAIL: profileApi.PROFILE_ENDPOINTS.VERIFY_EMAIL,
  CHANGE_PASSWORD: profileApi.PROFILE_ENDPOINTS.CHANGE_PASSWORD,
  SET_NAME: profileApi.PROFILE_ENDPOINTS.SET_NAME,
  SET_PHONE: profileApi.PROFILE_ENDPOINTS.SET_PHONE,
  SET_PASSWORD: profileApi.PROFILE_ENDPOINTS.SET_PASSWORD,

  // Wallet
  WALLET: walletApi.WALLET_ENDPOINTS.WALLET,
  TRANSACTIONS: walletApi.WALLET_ENDPOINTS.TRANSACTIONS,
  DEPOSIT: walletApi.WALLET_ENDPOINTS.DEPOSIT,
  WITHDRAW: walletApi.WALLET_ENDPOINTS.WITHDRAW,
  EXCHANGE_CURRENCY: walletApi.WALLET_ENDPOINTS.EXCHANGE_CURRENCY,
  WALLET_BETS: walletApi.WALLET_ENDPOINTS.WALLET_BETS,
  WALLET_WITHDRAW: walletApi.WALLET_ENDPOINTS.WALLET_WITHDRAW,
  DEPOSIT_INFO: walletApi.WALLET_ENDPOINTS.DEPOSIT_INFO,
  DEPOSIT_TRANSACTIONS: walletApi.WALLET_ENDPOINTS.DEPOSIT_TRANSACTIONS,
  DEPOSIT_GENERATE_ADDRESS: walletApi.WALLET_ENDPOINTS.DEPOSIT_GENERATE_ADDRESS,
  WALLET_INFO: walletApi.WALLET_ENDPOINTS.WALLET_INFO,
  GET_CURRENCIES: walletApi.WALLET_ENDPOINTS.GET_CURRENCIES,
  GET_EXCHANGE_RATE: walletApi.WALLET_ENDPOINTS.GET_EXCHANGE_RATE,
  GET_ADDRESS_BOOKS: walletApi.WALLET_ENDPOINTS.GET_ADDRESS_BOOKS,
  CREATE_ADDRESS_BOOK: walletApi.WALLET_ENDPOINTS.CREATE_ADDRESS_BOOK,
  UPDATE_ADDRESS_BOOK: walletApi.WALLET_ENDPOINTS.UPDATE_ADDRESS_BOOK,
  DELETE_ADDRESS_BOOK: walletApi.WALLET_ENDPOINTS.DELETE_ADDRESS_BOOK,

  // Games
  GAMES: gamesApi.GAMES_ENDPOINTS.GAMES,
  GAME_PROVIDERS: gamesApi.GAMES_ENDPOINTS.GAME_PROVIDERS,
  GAME_CATEGORIES: gamesApi.GAMES_ENDPOINTS.GAME_CATEGORIES,
  GAMES_BY_CATEGORY: gamesApi.GAMES_ENDPOINTS.GAMES_BY_CATEGORY,
  PLACE_BET: gamesApi.GAMES_ENDPOINTS.PLACE_BET,
  BET_HISTORY: gamesApi.GAMES_ENDPOINTS.BET_HISTORY,

  // Promotions
  PROMOTIONS: promotionsApi.PROMOTIONS_ENDPOINTS.PROMOTIONS,
  CLAIM_BONUS: promotionsApi.PROMOTIONS_ENDPOINTS.CLAIM_BONUS,

  // Support
  TICKETS: supportApi.SUPPORT_ENDPOINTS.TICKETS,
  CREATE_TICKET: supportApi.SUPPORT_ENDPOINTS.CREATE_TICKET,

  // Referrals
  REFERRAL_INFO: REFERRAL_ENDPOINTS.REFERRAL_INFO,

  // MetaMask Authentication
  METAMASK_NONCE: METAMASK_ENDPOINTS.METAMASK_NONCE,
  METAMASK_VERIFY: METAMASK_ENDPOINTS.METAMASK_VERIFY,
  METAMASK_PROFILE: METAMASK_ENDPOINTS.METAMASK_PROFILE,

  // Trust Wallet Authentication
  TRUSTWALLET_NONCE: TRUSTWALLET_ENDPOINTS.TRUSTWALLET_NONCE,
  TRUSTWALLET_VERIFY: TRUSTWALLET_ENDPOINTS.TRUSTWALLET_VERIFY,
  TRUSTWALLET_PROFILE: TRUSTWALLET_ENDPOINTS.TRUSTWALLET_PROFILE,

  // TON Wallet Authentication
  TON_NONCE: TON_ENDPOINTS.TON_NONCE,
  TON_VERIFY: TON_ENDPOINTS.TON_VERIFY,
  TON_PROFILE: TON_ENDPOINTS.TON_PROFILE,
} as const;

// ---------------------------------------------------------------------------
// Re-exports: 公共类型 (types/api)
// ---------------------------------------------------------------------------

export type {
  ApiResponse,
  ApiError,
  RequestConfig,
  PaginationParams,
  PaginatedResponse,
} from "@/types/api";
export { API_BASE_URL } from "@/types/api";

// ---------------------------------------------------------------------------
// Re-exports: 各模块类型与 API
// ---------------------------------------------------------------------------

export * from "./auth";
export * from "./profile";
export * from "./wallet";
export * from "./games";
export * from "./referral";
export * from "./metamask";
export * from "./trustwallet";
export * from "./ton";
export { apiClient } from "./client";
