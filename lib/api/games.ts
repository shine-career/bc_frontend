import type { GameCategory, Game } from "@/types/games";
import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const GAMES_ENDPOINTS = {
  GAMES: "/api/v1/games",
  GAME_PROVIDERS: "/api/v1/games/providers",
  GAME_CATEGORIES: "/api/v1/games/games-categories",
  GAMES_BY_CATEGORY: "/api/v1/games/by-category",
  PLACE_BET: "/api/v1/games/bet",
  BET_HISTORY: "/api/v1/games/bets",
} as const;

// ---------------------------------------------------------------------------
// Types (简化版 Game / Bet，完整 Game 见 types/games)
// ---------------------------------------------------------------------------

export interface GameSchema {
  id: string;
  name: string;
  category: string;
  provider: string;
  image: string;
  isActive: boolean;
  minBet: number;
  maxBet: number;
  rtp: number;
  createdAt: string;
  updatedAt: string;
}

export interface Bet {
  id: string;
  userId: string;
  gameId: string;
  amount: number;
  currency: string;
  multiplier: number;
  payout: number;
  status: "pending" | "won" | "lost" | "cancelled";
  result?: unknown;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function getGames(
  params?: Record<string, string | number | boolean>
): Promise<{ games: unknown[] }> {
  return apiClient.getWithParams<{ games: unknown[] }>(
    GAMES_ENDPOINTS.GAMES,
    params
  );
}

export async function getGameProviders(): Promise<{
  providers: unknown[];
}> {
  return apiClient.get<{ providers: unknown[] }>(
    GAMES_ENDPOINTS.GAME_PROVIDERS
  );
}

export async function getGameCategories(): Promise<GameCategory[]> {
  const res = await apiClient.get<
    | { data: GameCategory[] }
    | { code: number; data: GameCategory[]; message?: string }
    | GameCategory[]
  >(GAMES_ENDPOINTS.GAME_CATEGORIES);
  if (!res || typeof res !== "object") return [];
  if (Array.isArray(res)) return res;
  if ("data" in res && Array.isArray(res.data)) return res.data;
  return [];
}

export async function getGamesByCategory(
  categoryName: string,
  limit = 100
): Promise<Game[]> {
  const res = await apiClient.getWithParams<{
    code?: number;
    data?: Game[];
    message?: string;
  }>(GAMES_ENDPOINTS.GAMES_BY_CATEGORY, {
    extraGameType: categoryName,
    limit,
  });
  if (res?.code === 200 && Array.isArray(res.data)) return res.data;
  return [];
}

export async function placeBet(data: unknown): Promise<{ bet: unknown }> {
  return apiClient.request<{ bet: unknown }>(GAMES_ENDPOINTS.PLACE_BET, {
    method: "POST",
    body: data,
  });
}

export async function getBetHistory(
  params?: Record<string, string | number | boolean>
): Promise<{ bets: unknown[] }> {
  return apiClient.getWithParams<{ bets: unknown[] }>(
    GAMES_ENDPOINTS.BET_HISTORY,
    params
  );
}
