/**
 * 游戏相关 API 类型（与 GameProvider / 后端接口一致）
 */

export interface GameCategory {
  id: number;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Game {
  id: number;
  gameCode: string;
  gameName: string;
  gameType: string;
  imageUrl: string;
  productId: number;
  productCode: number;
  supportCurrency: string;
  status: string;
  allowFreeRound: boolean;
  langName: unknown;
  langIcon: unknown;
  category?: number | null;
  enabled: boolean;
  provider?: string | null;
  extra_gameType?: string | null;
  extra_provider?: string | null;
  extra_gameName?: string | null;
  extra_langName?: unknown;
  extra_imageUrl?: string | null;
  coverImage?: unknown;
  isHot?: boolean;
  isNew?: boolean;
  isRecommended?: boolean;
  onlinePlayers?: number | null;
  launchParams?: unknown;
  visibility?: unknown;
  aggregator?: string | null;
  inManager: boolean;
  createdAt?: string;
  updatedAt?: string;
}
