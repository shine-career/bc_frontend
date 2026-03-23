import { CATEGORY_CONFIG } from "@/constants/categories";

/**
 * Get icon for a category name or tab
 * Uses unified category configuration
 * @param categoryNameOrTab - Category name or tab ID
 * @param isMobile - Whether to return mobile icon (default: false for PC)
 */
export const getCategoryIcon = (
  categoryNameOrTab: string,
  isMobile = false
): string => {
  // First try to match as tab ID
  const config = CATEGORY_CONFIG[categoryNameOrTab];
  if (config) {
    return isMobile && config.mobileIcon ? config.mobileIcon : config.icon;
  }

  // Then try to match as category name
  const lowerName = categoryNameOrTab.toLowerCase();
  for (const config of Object.values(CATEGORY_CONFIG)) {
    if (config.possibleNames.some((name) => name.toLowerCase() === lowerName)) {
      return isMobile && config.mobileIcon ? config.mobileIcon : config.icon;
    }
  }

  // Default icon if no match found
  return "/icons/game.svg";
};

/**
 * Get tab ID for a category name (for routing / ?tab=xxx)
 * Matches mobile game nav and sidebar.
 */
export const getCategoryTabId = (categoryName: string): string => {
  const lowerName = categoryName.toLowerCase();
  for (const [tab, config] of Object.entries(CATEGORY_CONFIG)) {
    if (config.possibleNames.some((name) => name.toLowerCase() === lowerName)) {
      return tab;
    }
  }
  return categoryName.toLowerCase().replace(/\s+/g, "-");
};

/**
 * Get i18n key for a category name (e.g. "games.slots").
 * Returns null if no match (caller may fallback to raw name).
 */
export const getCategoryI18nKey = (categoryName: string): string | null => {
  const lowerName = categoryName.toLowerCase();
  for (const config of Object.values(CATEGORY_CONFIG)) {
    if (config.possibleNames.some((name) => name.toLowerCase() === lowerName)) {
      return config.i18nKey;
    }
  }
  return null;
};
