/**
 * Re-export category configuration from constants
 * This file is kept for backward compatibility
 */
export { CATEGORY_CONFIG, type CategoryConfig } from "@/constants/categories";

/**
 * Helper function to find category name from available categories
 */
export function findCategoryName(
  possibleNames: string[],
  availableCategories?: Array<{ name: string }>
): string | null {
  if (!availableCategories || availableCategories.length === 0) {
    return possibleNames[0] || null;
  }

  // Strategy 1: Exact match (case-sensitive)
  for (const possibleName of possibleNames) {
    const matched = availableCategories.find(
      (cat) => cat.name === possibleName
    );
    if (matched) return matched.name;
  }

  // Strategy 2: Case-insensitive exact match
  for (const possibleName of possibleNames) {
    const matched = availableCategories.find(
      (cat) => cat.name.toLowerCase() === possibleName.toLowerCase()
    );
    if (matched) return matched.name;
  }

  // Strategy 3: Partial match
  for (const possibleName of possibleNames) {
    const matched = availableCategories.find((cat) => {
      const catLower = cat.name.toLowerCase().trim();
      const possibleLower = possibleName.toLowerCase().trim();
      return (
        catLower.includes(possibleLower) ||
        possibleLower.includes(catLower) ||
        catLower === possibleLower
      );
    });
    if (matched) return matched.name;
  }

  // Fallback: Use first possible name
  return possibleNames[0] || null;
}
