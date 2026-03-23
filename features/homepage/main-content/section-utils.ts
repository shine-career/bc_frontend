/**
 * Utility functions for determining which sections to show
 * Extracted from MainContent.tsx for better maintainability
 */

import { mapTabToCategoryName } from "@/lib/game-mapper";

const HASH_SECTIONS = [
  "hash",
  "latest-bets",
  "game-manufacturers",
  "latest-earnings",
] as const;

const COMMON_SECTIONS = [
  "latest-bets",
  "game-manufacturers",
  "latest-earnings",
] as const;

/**
 * Get category name from URL or tab
 */
export function getCategoryName(
  categoryFromUrl: string | null,
  currentTab: string | null,
  categories?: Array<{ name: string }>
): string | null {
  if (categoryFromUrl) {
    return decodeURIComponent(categoryFromUrl);
  }
  if (currentTab) {
    return mapTabToCategoryName(currentTab, categories) || null;
  }
  return null;
}

/**
 * Check if category exists in available categories
 */
export function categoryExists(
  categoryName: string | null,
  categories?: Array<{ name: string }>
): boolean {
  if (!categoryName || !categories || categories.length === 0) {
    return false;
  }
  return categories.some(
    (cat) =>
      cat.name === categoryName ||
      cat.name.toLowerCase() === categoryName.toLowerCase()
  );
}

/**
 * Create a function to determine which sections to show
 */
export function createShouldShowSection(
  currentTab: string | null,
  categoryFromUrl: string | null,
  categories?: Array<{ name: string }>,
  categoryGamesCount: number = 0
) {
  const categoryName = getCategoryName(categoryFromUrl, currentTab, categories);

  return (sectionType: string): boolean => {
    // If no tab parameter, show all sections (lobby page)
    if (!currentTab) {
      return true;
    }

    // Hash games is special - always show hash-specific sections
    if (currentTab === "hash") {
      return HASH_SECTIONS.includes(sectionType as any);
    }

    // Common sections that appear on all category pages
    if (COMMON_SECTIONS.includes(sectionType as any)) {
      return true;
    }

    // For category-specific sections, check if the category exists
    if (sectionType === "category") {
      if (categoryExists(categoryName, categories)) {
        return true;
      }
      // Show if there are games for this category
      if (categoryGamesCount > 0) {
        return true;
      }
    }

    return false;
  };
}
