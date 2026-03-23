"use client";

import React, { createContext, useContext, useState } from "react";
import { useI18n } from "./I18nProvider";
import { Locale } from "@/lib/i18n";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSelectedLanguage } from "@/store/slices/userSettingsSlice";
import { useLocalStorage } from "usehooks-ts";

interface Language {
  code: string;
  name: string;
}

interface LanguageContextType {
  currentLanguage: Language;
  setCurrentLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

// Map existing language codes to i18n locale codes
const languageCodeMap: Record<string, Locale> = {
  cn: "zh",
  en: "en",
  zh: "zh",
};

// Reverse map for getting language code from locale
const localeToLanguageMap: Record<Locale, string> = {
  en: "en",
  zh: "cn",
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const { setLocale } = useI18n();

  // 使用 useLocalStorage hook 管理语言持久化
  const [storedLanguage, setStoredLanguage] = useLocalStorage<Language | null>(
    "selected_language",
    null
  );

  // Initialize language state with lazy initializer
  // This runs only once on mount and doesn't cause re-renders
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    // 1. 优先从 localStorage 读取（通过 useLocalStorage hook）
    if (storedLanguage) {
      return storedLanguage;
    }

    // 2. 从 Redux store 读取（向后兼容）- but we can't access it synchronously in initializer
    // So we'll just use the default and let the effect handle it if needed

    // 3. 使用默认值
    return {
      code: "en",
      name: "English",
    };
  });

  // Save language to localStorage and Redux store when it changes and update i18n
  const handleLanguageChange = async (language: Language) => {
    setCurrentLanguage(language);
    const languageJson = JSON.stringify(language);

    // 1. 保存到 localStorage（优先，使用 useLocalStorage hook）
    setStoredLanguage(language);

    // 2. 保存到 Redux store（向后兼容）
    dispatch(setSelectedLanguage(languageJson));

    // 3. Update i18n locale
    const i18nLocale = languageCodeMap[language.code] || "en";
    await setLocale(i18nLocale);
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setCurrentLanguage: handleLanguageChange,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};
