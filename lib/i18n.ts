"use client";

import i18next from "i18next";
import {
  initReactI18next,
  useTranslation as useReactI18next,
} from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";

export type Locale = "en" | "zh";

export interface Translation {
  [key: string]: string | Translation;
}

export interface LocaleData {
  [namespace: string]: Translation;
}

// Check if i18next is already initialized
const isInitialized = i18next.isInitialized;

if (!isInitialized) {
  i18next
    .use(
      resourcesToBackend(async (language: string, namespace: string) => {
        // For Next.js, load from public/locales directory
        const loadLocale = async (lang: string) => {
          if (typeof window === "undefined") {
            // Server-side: use fs module to read file
            try {
              const fs = await import("fs");
              const path = await import("path");
              const filePath = path.join(
                process.cwd(),
                "public",
                "locales",
                `${lang}.json`
              );
              const fileContent = fs.readFileSync(filePath, "utf8");
              return JSON.parse(fileContent);
            } catch (error) {
              console.error(`Failed to load locale ${lang} on server:`, error);
              throw error;
            }
          } else {
            // Client-side: use fetch with relative path
            try {
              const response = await fetch(`/locales/${lang}.json`);
              if (!response.ok) {
                throw new Error(
                  `Failed to fetch /locales/${lang}.json: ${response.status}`
                );
              }
              return await response.json();
            } catch (error) {
              console.error(`Failed to load locale ${lang} on client:`, error);
              throw error;
            }
          }
        };

        try {
          const data = await loadLocale(language);
          return { default: data };
        } catch (error) {
          // Fallback to English if language file not found
          if (language !== "en") {
            try {
              const data = await loadLocale("en");
              return { default: data };
            } catch (fallbackError) {
              console.error("Failed to load fallback locale:", fallbackError);
              // Return empty object as last resort
              return { default: {} };
            }
          }
          // Return empty object as last resort
          return { default: {} };
        }
      })
    )
    .use(initReactI18next)
    .init({
      lng: "en",
      fallbackLng: "en",
      defaultNS: "translation",
      ns: "translation",
      interpolation: {
        escapeValue: false, // React already escapes values
      },
      react: {
        useSuspense: false, // Disable suspense for SSR compatibility
      },
      keySeparator: ".", // Use dot notation for nested keys
      nsSeparator: false, // No namespace separator
    });
}

// Export the configured i18n instance
export const i18n = i18next;

// Compatibility hook that wraps react-i18next's useTranslation
// This maintains API compatibility with the existing codebase
export function useTranslation() {
  const { t: reactT, i18n: reactI18n } = useReactI18next();

  // Create a compatible t function that matches the old API
  const t = (key: string, params?: Record<string, string | number>): string => {
    if (!params) {
      return reactT(key);
    }

    // i18next uses {{param}} format by default, which matches our old implementation
    return reactT(key, params);
  };

  // Get all translations for current locale
  const getTranslations = (): LocaleData => {
    const data = reactI18n.store.data[reactI18n.language];
    if (data && typeof data === "object" && "translation" in data) {
      return { translation: data.translation as Translation } as LocaleData;
    }
    return (data as LocaleData) || {};
  };

  // Check if a key exists
  const hasKey = (key: string): boolean => {
    const keys = key.split(".");
    const data = reactI18n.store.data[reactI18n.language];
    let value: any =
      data && typeof data === "object" && "translation" in data
        ? (data as any).translation
        : data || {};

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return false;
      }
    }

    return typeof value === "string";
  };

  return {
    t,
    locale: reactI18n.language as Locale,
    setLocale: async (locale: Locale) => {
      await reactI18n.changeLanguage(locale);
    },
    translations: getTranslations(),
    hasKey,
  };
}
