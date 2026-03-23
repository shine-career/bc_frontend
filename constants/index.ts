/**
 * 统一常量导出
 * 
 * 所有常量都应该从这个文件导出，方便统一管理
 */

// API 相关常量
export { API_BASE_URL, API_ENDPOINTS, TON_API_BASE_URL } from './api';

// 首页相关常量
export {
  STATUS_OPTIONS,
  TAB_TO_VIEW_ALL_ROUTE,
  NEW_LAUNCHES_BREAKPOINTS,
  GAME_MANUFACTURERS_BREAKPOINTS,
} from './homepage';

// 侧边栏相关常量
export {
  topButtons,
  navigationItems,
  gameCategories,
  membershipItems,
  tutorialItems,
  serviceItems,
  collapsedOnlyItems,
  paymentMethods,
  appDownloads,
  languageData,
  sidebarSections,
  type SidebarItem,
  type SidebarSection,
  type TopButton,
  type PaymentMethod,
  type AppDownload,
} from './sidebar';

// 分类配置常量
export {
  CATEGORY_CONFIG,
  type CategoryConfig,
} from './categories';

// 钱包相关常量
export {
  WITHDRAWAL_LIMITS,
  NETWORK_TO_BLOCKCHAIN,
  NETWORK_TO_CHAIN_API,
} from './wallet';

// 游戏相关常量
export {
  HASH_GAME_TEMPLATES,
  GAME_BADGE_TYPES,
  DEFAULT_GAME_IMAGE,
  GAME_IMAGE_CONFIG,
  HASH_GAME_DEFAULT_CONFIG,
} from './games';

// 认证相关常量
export {
  AUTH_CHANGED_EVENT,
  ESSENTIAL_LOCALSTORAGE_KEYS,
} from './auth';

// HTTP 相关常量
export {
  HTTP_TIMEOUT,
  REDIRECT_COOLDOWN,
  SKIP_REDIRECT_ENDPOINTS,
  HTTP_HEADERS,
} from './http';

// 验证相关常量
export {
  VALIDATION_RULES,
} from './validation';
