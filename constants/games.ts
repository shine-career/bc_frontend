/**
 * 游戏相关常量
 */

// 哈希游戏模板配置
export const HASH_GAME_TEMPLATES = [
  { title: "Dice Roll", chances: "1.95" },
  { title: "Coin Flip", chances: "1.98" },
  { title: "Number Guess", chances: "1.92" },
  { title: "Color Pick", chances: "1.96" },
  { title: "Card Draw", chances: "1.94" },
  { title: "Lucky 7", chances: "1.97" },
  { title: "High Low", chances: "1.93" },
  { title: "Sum Total", chances: "1.91" },
  { title: "Pattern Match", chances: "1.99" },
  { title: "Random Pick", chances: "1.89" },
  { title: "Double Up", chances: "1.88" },
  { title: "Triple Win", chances: "1.87" },
  { title: "Mega Roll", chances: "1.86" },
  { title: "Super Flip", chances: "1.85" },
  { title: "Ultra Guess", chances: "1.84" },
  { title: "Pro Pick", chances: "1.83" },
  { title: "Elite Draw", chances: "1.82" },
  { title: "Master 7", chances: "1.81" },
  { title: "Champion Low", chances: "1.80" },
  { title: "Legend Sum", chances: "1.79" },
  { title: "Hero Match", chances: "1.78" },
  { title: "King Pick", chances: "1.77" },
  { title: "Queen Up", chances: "1.76" },
  { title: "Ace Win", chances: "1.75" },
  { title: "Joker Roll", chances: "1.74" },
] as const;

// 游戏徽章类型
export const GAME_BADGE_TYPES = {
  NEW: "NEW",
  HOT: "HOT",
  RECOMMENDED: "RECOMMENDED",
} as const;

// 默认游戏图片占位符
export const DEFAULT_GAME_IMAGE = "/images/placeholder-game.jpg";

// 游戏图片生成配置
export const GAME_IMAGE_CONFIG = {
  COUNT: 15,
  PREFIX: "Game",
  EXTENSION: ".jpg",
  PATH_PREFIX: "/images/games/",
} as const;

// 哈希游戏默认配置
export const HASH_GAME_DEFAULT_CONFIG = {
  BACKGROUND_IMAGE: "/images/games/6850b36f2bd45516f6329cf19663fc91b6440882.png",
  BETTING_ADDRESS: "TXS3PfAU9hemKkoBWRUfsUkGBSrZGagh6X",
  ROUTE_PREFIX: "/hashgames",
  TRANSFER_BETTING_SUFFIX: "/transfer-betting",
  PAGE_BETTING_SUFFIX: "/page-betting",
} as const;
