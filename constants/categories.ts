/**
 * 游戏分类配置常量
 */

export interface CategoryConfig {
  tab: string;
  possibleNames: string[];
  icon: string; // PC端图标
  mobileIcon?: string; // 移动端图标（可选，未提供时使用PC端图标）
  i18nKey: string; // 多语言 key，如 "games.slots"
}

/**
 * Unified category mapping configuration
 * Maps tab IDs to possible category names and icons
 */
export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  slots: {
    tab: "slots",
    possibleNames: ["SLOT", "Slots", "SLOTS", "slot", "Slot"],
    icon: "/icons/dice.svg",
    mobileIcon: "/icons/Slots.svg",
    i18nKey: "games.slots",
  },
  casino: {
    tab: "casino",
    possibleNames: [
      "LIVE_CASINO",
      "Live Casino",
      "LIVE CASINO",
      "Casino",
      "casino",
    ],
    icon: "/icons/casino.svg",
    mobileIcon: "/icons/Casino1.svg",
    i18nKey: "games.live",
  },
  futures: {
    tab: "futures",
    possibleNames: ["FUTURES", "Futures", "futures"],
    icon: "/icons/Futures.svg",
    mobileIcon: "/icons/Futures1.svg",
    i18nKey: "games.futures",
  },
  crypto: {
    tab: "crypto",
    possibleNames: [
      "CRYPTO_GAMES",
      "Crypto Games",
      "CRYPTO GAMES",
      "Crypto",
      "crypto",
    ],
    icon: "/icons/Cryptogra.svg",
    mobileIcon: "/icons/Cryptogra1.svg",
    i18nKey: "games.crypto",
  },
  sport: {
    tab: "sport",
    possibleNames: ["SPORT", "Sport", "Sports", "sport", "sports"],
    icon: "/icons/football.svg",
    mobileIcon: "/icons/Sport.svg",
    i18nKey: "games.sports",
  },
  table: {
    tab: "table",
    possibleNames: [
      "TABLE_GAMES",
      "Table Games",
      "TABLE GAMES",
      "Table",
      "table",
    ],
    icon: "/icons/tablegame.svg",
    i18nKey: "games.table",
  },
  hash: {
    tab: "hash",
    possibleNames: [
      "HASH_GAMES",
      "Hash Games",
      "HASH GAMES",
      "Hash",
      "hash",
    ],
    icon: "/icons/bitcoin.svg",
    i18nKey: "games.hashgames",
  },
  fishing: {
    tab: "fishing",
    possibleNames: ["FISHING", "Fishing", "fishing"],
    icon: "/icons/game.svg",
    i18nKey: "games.fishing",
  },
  poker: {
    tab: "poker",
    possibleNames: ["POKER", "Poker", "poker"],
    icon: "/icons/game.svg",
    i18nKey: "games.poker",
  },
} as const;
