"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { apiService } from "@/lib/api";
import type { GameCategory, Game } from "@/types/games";

export type { GameCategory, Game };

interface GameContextType {
  categories: GameCategory[];
  games: Record<string, Game[]>; // Key is category name (extra_gameType)
  loading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  fetchGamesByCategory: (categoryName: string) => Promise<void>;
  getGamesForCategory: (categoryName: string) => Game[];
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};

const LOCAL_GAME_CATEGORIES: GameCategory[] = [
  { id: 1, name: "Slots" },
  { id: 2, name: "Live Casino" },
  { id: 3, name: "Futures" },
  { id: 4, name: "Crypto Games" },
  { id: 5, name: "Sport" },
  { id: 6, name: "Table Games" },
];

interface GameProviderProps {
  children: React.ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const [categories, setCategories] = useState<GameCategory[]>(
    LOCAL_GAME_CATEGORIES
  );
  const [games, setGames] = useState<Record<string, Game[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchingRef = useRef<Set<string>>(new Set());
  const gamesRef = useRef<Record<string, Game[]>>({});

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const categoriesData = await apiService.getGameCategories();
      if (categoriesData.length > 0) {
        setCategories(categoriesData);
      } else {
        setCategories(LOCAL_GAME_CATEGORIES);
      }
    } catch (err: unknown) {
      console.error("Error fetching categories:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch categories"
      );
      setCategories(LOCAL_GAME_CATEGORIES);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGamesByCategory = useCallback(
    async (categoryName: string) => {
      // Don't fetch if already in progress
      if (fetchingRef.current.has(categoryName)) {
        return;
      }

      // Check if already loaded using ref (avoids dependency issues)
      if (
        gamesRef.current[categoryName] &&
        gamesRef.current[categoryName].length > 0
      ) {
        return;
      }

      // Mark as fetching
      fetchingRef.current.add(categoryName);

      try {
        setLoading(true);
        setError(null);
        const data = await apiService.getGamesByCategory(categoryName, 100);
        setGames((prev) => {
          if (prev[categoryName] && prev[categoryName].length > 0) return prev;
          const updated = { ...prev, [categoryName]: data };
          gamesRef.current = updated;
          return updated;
        });
      } catch (err: unknown) {
        console.error(
          `Error fetching games for category ${categoryName}:`,
          err
        );
        setError(
          err instanceof Error
            ? err.message
            : `Failed to fetch games for ${categoryName}`
        );
        // Set empty array for this category to prevent repeated failed requests
        setGames((prev) => {
          const updated = {
            ...prev,
            [categoryName]: [],
          };
          gamesRef.current = updated;
          return updated;
        });
      } finally {
        setLoading(false);
        fetchingRef.current.delete(categoryName);
      }
    },
    [] // No dependencies - uses refs to avoid infinite loops
  );

  const getGamesForCategory = useCallback(
    (categoryName: string): Game[] => {
      // Use ref for synchronous access, but also check state
      return games[categoryName] || gamesRef.current[categoryName] || [];
    },
    [games]
  );

  // Sync ref when games state changes
  useEffect(() => {
    gamesRef.current = games;
  }, [games]);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return (
    <GameContext.Provider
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
    </GameContext.Provider>
  );
};
