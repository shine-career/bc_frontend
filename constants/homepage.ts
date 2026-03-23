/**
 * 首页相关常量
 */

// Status options keys for latest bets table (use with t() function)
export const STATUS_OPTION_KEYS = [
  "status.upToDate",
  "status.daily",
  "status.checkingForUpdates",
  "status.installingUpdates",
  "status.updateFailed",
  "status.connected",
  "status.disconnected",
  "status.syncing",
  "status.syncComplete",
] as const;

// Legacy status options (deprecated - use STATUS_OPTION_KEYS with t() instead)
export const STATUS_OPTIONS = [
  "Up to date",
  "Daily",
  "Checking for updates...",
  "Installing updates",
  "Update failed",
  "Connected",
  "Disconnected",
  "Syncing...",
  "Sync complete",
] as const;

// Tab to view all route mapping
export const TAB_TO_VIEW_ALL_ROUTE: Record<string, string> = {
  slots: "/slot",
  casino: "/casino",
  futures: "/futures",
  crypto: "/crypto-games",
  sport: "/sports",
  table: "/table-games",
  hash: "/hash-games",
} as const;

// View All pages that should show mobile footer and hide back button
export const VIEW_ALL_PAGES = [
  "/slots",
  "/hash-games",
  "/live-casino",
  "/futures",
  "/crypto-games",
  "/sports",
  "/table-games",
] as const;

/**
 * Swiper breakpoints configuration for new launches carousel
 * Static configuration - no need to memoize
 */
export const NEW_LAUNCHES_BREAKPOINTS = {
  320: { slidesPerView: 3.3 },
  375: { slidesPerView: 3.5 },
  425: { slidesPerView: 4.1 },
  768: { slidesPerView: 4.3 },
  1024: {
    slidesPerView: 5,
    spaceBetween: 20,
  },
  1440: { slidesPerView: 7.3 },
} as const;

/**
 * Swiper breakpoints configuration for game manufacturers carousel
 * Static configuration - no need to memoize
 */
export const GAME_MANUFACTURERS_BREAKPOINTS = {
  320: { slidesPerView: 1.3 },
  375: { slidesPerView: 1.5 },
  425: { slidesPerView: 2.3 },
  768: { slidesPerView: 3.3 },
  1024: { slidesPerView: 3.3 },
  1440: { slidesPerView: 4.5 },
} as const;
