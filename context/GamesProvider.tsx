"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { apiService, API_BASE_URL } from "@/lib/api";

export interface GameCategory {
  id: number;
  name: string;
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
  langName: any;
  langIcon: any;
  category: number | null;
  enabled: boolean;
  provider?: string | null;
  extra_gameType?: string | null;
  extra_provider?: string | null;
  extra_gameName?: string | null;
  extra_langName?: any;
  extra_imageUrl?: string | null;
  coverImage?: any;
  isHot?: boolean;
  isNew?: boolean;
  isRecommended?: boolean;
  onlinePlayers?: number | null;
  launchParams?: any;
  visibility?: any;
  aggregator?: string | null;
  inManager: boolean;
  createdAt: string;
  updatedAt: string;
}

interface GamesContextType {
  categories: GameCategory[];
  games: Record<string, Game[]>; // Key is category name (extra_gameType)
  loading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  fetchGamesByCategory: (categoryName: string) => Promise<void>;
  getGamesForCategory: (categoryName: string) => Game[];
}

const GamesContext = createContext<GamesContextType | undefined>(undefined);

export const useGames = () => {
  const context = useContext(GamesContext);
  if (context === undefined) {
    throw new Error("useGames must be used within a GamesProvider");
  }
  return context;
};

interface GamesProviderProps {
  children: React.ReactNode;
}

export const GamesProvider: React.FC<GamesProviderProps> = ({ children }) => {
  const [categories, setCategories] = useState<GameCategory[]>([]);
  const [games, setGames] = useState<Record<string, Game[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `${API_BASE_URL}/api/v1/games/games-categories`
      );
      const data = await response.json();

      if (data.data && Array.isArray(data.data)) {
        setCategories(data.data);
      } else {
        setError("Invalid response format");
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch categories"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch games by category name (extra_gameType)
  const fetchGamesByCategory = useCallback(
    async (categoryName: string) => {
      // Don't fetch if already loaded
      if (games[categoryName] && games[categoryName].length > 0) {
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          `${API_BASE_URL}/api/v1/games/by-category?extraGameType=${encodeURIComponent(categoryName)}&limit=100`
        );
        const data = await response.json();

        if (data.code === 200 && data.data && Array.isArray(data.data)) {
          setGames((prev) => ({
            ...prev,
            [categoryName]: data.data,
          }));
        } else {
          setError(data.message || "Failed to fetch games");
          // Set empty array for this category
          setGames((prev) => ({
            ...prev,
            [categoryName]: [],
          }));
        }
      } catch (err) {
        console.error("Error fetching games:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch games");
        // Set empty array for this category
        setGames((prev) => ({
          ...prev,
          [categoryName]: [],
        }));
      } finally {
        setLoading(false);
      }
    },
    [games]
  );

  // Get games for a specific category
  const getGamesForCategory = useCallback(
    (categoryName: string): Game[] => {
      return games[categoryName] || [];
    },
    [games]
  );

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <GamesContext.Provider
      value={{
        categories,
        games,
        loading,
        error,
        fetchCategories,
        fetchGamesByCategory,
        getGamesForCategory,
      }}
    >
      {children}
    </GamesContext.Provider>
  );
};
