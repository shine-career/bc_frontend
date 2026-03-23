/**
 * Hook to detect clicks outside of a referenced element
 * Used for dropdowns, modals, and other components that need to close on outside click
 */

import { useEffect, RefObject } from "react";

interface UseClickOutsideOptions {
  /**
   * Callback function to execute when click outside is detected
   */
  handler: () => void;
  /**
   * Whether the hook is enabled
   */
  enabled?: boolean;
  /**
   * Additional elements to exclude from outside click detection
   */
  excludeRefs?: RefObject<HTMLElement>[];
}

/**
 * Hook to detect clicks outside of a referenced element
 *
 * @param ref - Reference to the element to detect clicks outside of
 * @param options - Configuration options
 */
export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T>,
  options: UseClickOutsideOptions
): void {
  const { handler, enabled = true, excludeRefs = [] } = options;

  useEffect(() => {
    if (!enabled) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      // Check if click is inside the main ref element
      if (ref.current && ref.current.contains(target)) {
        return;
      }

      // Check if click is inside any excluded elements
      for (const excludeRef of excludeRefs) {
        if (excludeRef.current && excludeRef.current.contains(target)) {
          return;
        }
      }

      // Click is outside, execute handler
      handler();
    };

    // Use mousedown and touchstart for better mobile support
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [ref, handler, enabled, excludeRefs]);
}
