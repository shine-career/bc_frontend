/**
 * API 相关常量
 */

// API Base Configuration
// Support both NEXT_PUBLIC_API_URL (from guide) and NEXT_PUBLIC_API_BASE_URL (existing)
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000";

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  SIGNUP: "/api/v1/users/signup",
  LOGIN: "/api/v1/users/signin",
  LOGOUT: "/api/v1/users/auth/logout",
  REFRESH_TOKEN: "/api/v1/users/refresh",
  FORGOT_PASSWORD: "/api/v1/users/forgot-password",
  RESET_PASSWORD: "/api/v1/users/reset-password",
  VERIFY_EMAIL_CODE: "/api/v1/users/confirm-email-code",

  // User Profile
  PROFILE: "/api/v1/users/profile",
  UPDATE_PROFILE: "/api/v1/users/profile",

  // Wallet (Legacy - kept for backward compatibility)
  WALLET: "/api/v1/wallet",
  TRANSACTIONS: "/api/v1/wallet/transactions",
  DEPOSIT: "/api/v1/wallet/deposit",
  WITHDRAW: "/api/v1/wallet/withdraw",
  EXCHANGE_CURRENCY: "/api/v1/wallets/exchange",
  WALLET_BETS: "/api/v1/wallets/bets",
  WALLET_WITHDRAW: "/api/v1/users/withdraw",
  GET_CURRENCIES: "/api/v1/wallets/get-currencies",
  GET_EXCHANGE_RATE: "/api/v1/wallets/get-exchange-rate",

  // Deposit API (New structure)
  DEPOSIT_INFO: "/api/v1/user/deposit/info",
  DEPOSIT_TRANSACTIONS: "/api/v1/user/deposit/transactions",
  DEPOSIT_GENERATE_ADDRESS: "/api/v1/user/deposit/generate-address",

  // Games
  GAMES: "/api/v1/games",
  GAME_PROVIDERS: "/api/v1/games/providers",
  GAME_CATEGORIES: "/api/v1/games/games-categories",
  GAMES_BY_CATEGORY: "/api/v1/games/by-category",
  PLACE_BET: "/api/v1/games/bet",
  BET_HISTORY: "/api/v1/games/bets",

  // Promotions
  PROMOTIONS: "/api/v1/promotions",
  CLAIM_BONUS: "/api/v1/promotions/claim",

  // Support
  TICKETS: "/api/v1/support/tickets",
  CREATE_TICKET: "/api/v1/support/tickets",

  // Referrals
  REFERRAL_INFO: "/api/v1/users/referal-info",
  SET_TELEGRAM: "/api/v1/users/set-telegram",
  SET_WITHDRAW_PASSWORD: "/api/v1/users/set-withdrawal-password",
  SET_AVATAR: "/api/v1/users/set-avatar",
  VERIFY_EMAIL: "/api/v1/users/verify-email",
  CHANGE_PASSWORD: "/api/v1/users/change-password",
  SET_NAME: "/api/v1/users/set-name",
  SET_PHONE: "/api/v1/users/set-phone",
  SET_PASSWORD: "/api/v1/users/set-password",
  GOOGLE_OAUTH_CALLBACK: "/api/v1/users/auth/google/callback",

  // OAuth endpoints (backend-handled)
  GOOGLE_OAUTH: "/api/v1/users/auth/google",
  AUTH_ME: "/api/v1/users/auth/me",
  AUTH_LOGOUT: "/api/v1/users/auth/logout",
  WALLET_INFO: "/api/v1/wallets/info",

  // MetaMask Authentication
  METAMASK_NONCE: "/api/v1/users/auth/nonce",
  METAMASK_VERIFY: "/api/v1/users/auth/verify",
  METAMASK_PROFILE: "/api/v1/users/profile-metamask",

  // Trust Wallet Authentication
  TRUSTWALLET_NONCE: "/api/v1/users/auth/trustwallet/nonce",
  TRUSTWALLET_VERIFY: "/api/v1/users/auth/trustwallet/verify",
  TRUSTWALLET_PROFILE: "/api/v1/users/profile-trustwallet",

  // TON Wallet Authentication
  TON_NONCE: "/api/v1/users/auth/ton/nonce",
  TON_VERIFY: "/api/v1/users/auth/ton/verify",
  TON_PROFILE: "/api/v1/users/profile-ton",
} as const;

// TON API Base URL
export const TON_API_BASE_URL = `${API_BASE_URL}/api/v1/users`;
