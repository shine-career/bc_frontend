import { Game } from "@/context/GameProvider";
import { CasinoCardProps } from "@/components/ui/cards/CasinoCard";
import { CATEGORY_CONFIG } from "@/constants/categories";
import { findCategoryName } from "@/lib/category-config";
import { GAME_BADGE_TYPES, DEFAULT_GAME_IMAGE } from "@/constants/games";

// Map Game object to CasinoCard format
export const mapGameToCard = (game: Game): CasinoCardProps => {
  // Determine badge based on game flags
  let badge = "";
  if (game.isNew) {
    badge = GAME_BADGE_TYPES.NEW;
  } else if (game.isHot) {
    badge = GAME_BADGE_TYPES.HOT;
  } else if (game.isRecommended) {
    badge = GAME_BADGE_TYPES.RECOMMENDED;
  }

  // Use extra_imageUrl if available, otherwise use imageUrl
  const imageUrl = game.extra_imageUrl || game.imageUrl || DEFAULT_GAME_IMAGE;

  // Get online players count or default
  const views = game.onlinePlayers?.toString() || "0";

  return {
    badge,
    image: imageUrl,
    views,
    user: "user", // Default user type
  };
};

/**
 * Map category tab parameter to category name (extra_gameType)
 * Uses unified category configuration
 */
export const mapTabToCategoryName = (
  tab: string,
  availableCategories?: Array<{ name: string }>
): string | null => {
  const config = CATEGORY_CONFIG[tab];
  if (!config) {
    return null;
  }

  const result = findCategoryName(config.possibleNames, availableCategories);
  if (
    result &&
    result === config.possibleNames[0] &&
    process.env.NODE_ENV === "development"
  ) {
    // Only log when using fallback (first possible name) in development
    // eslint-disable-next-line no-console
    console.info(`Using fallback for tab "${tab}": ${result}`);
  }
  return result;
};
