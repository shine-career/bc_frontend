/**
 * 语言选择器组件
 *
 * 特性：
 * - 模块化设计，逻辑分离到 hook
 * - 性能优化（React.memo, useMemo, useCallback）
 * - 支持受控和非受控模式
 * - 支持搜索过滤
 * - 支持排除区域（避免与触发按钮冲突）
 */

import React, { memo, useCallback } from "react";
import { Search } from "lucide-react";
import { useLanguageSelect } from "@/hooks/useLanguageSelect";
import LanguageFlag from "./LanguageFlag";

export interface Language {
  code: string;
  name: string;
  flag: string;
}

export const languages: Language[] = [
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "en", name: "English", flag: "🇬🇧" },
];

interface LanguageSelectProps {
  open?: boolean;
  onRequestClose?: () => void;
  triggerless?: boolean;
  inline?: boolean;
  value?: Language | null;
  onChange?: (lang: Language) => void;
  excludeRef?: React.RefObject<HTMLElement>; // 排除的区域（如触发按钮）
}

/**
 * 语言选择器组件
 * 使用 React.memo 优化性能，只在 props 变化时重渲染
 */
const LanguageSelect: React.FC<LanguageSelectProps> = memo(
  ({
    open,
    onRequestClose,
    triggerless,
    inline,
    value,
    onChange,
    excludeRef,
  }) => {
    const isControlled = typeof open === "boolean";

    const {
      isOpen,
      searchQuery,
      selectedLanguage,
      filteredLanguages,
      dropdownRef,
      handleLanguageSelect,
      handleSearchChange,
      toggleOpen,
    } = useLanguageSelect({
      isControlled,
      open,
      onRequestClose,
      initialValue: value,
      onChange,
      excludeRef,
    });

    // 优化搜索输入处理
    const handleSearchInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        handleSearchChange(e.target.value);
      },
      [handleSearchChange]
    );

    // 优化语言项点击处理
    const handleLanguageClick = useCallback(
      (lang: Language) => {
        handleLanguageSelect(lang);
      },
      [handleLanguageSelect]
    );

    return (
      <div className="relative right-[272px]" ref={dropdownRef}>
        {/* Trigger Button (optional) */}
        {!triggerless && (
          <div
            onClick={toggleOpen}
            className="flex items-center gap-3 px-4 py-3 bg-[#111923]/90 rounded-xl backdrop-blur-[32px] hover:bg-[#111923]/95 transition-colors cursor-pointer select-none"
          >
            <LanguageFlag
              code={selectedLanguage.code}
              name={selectedLanguage.name}
            />
            <span className="text-[#55657E] font-medium text-sm font-montserrat">
              {selectedLanguage.name}
            </span>
            <svg
              className={`w-4 h-4 text-[#55657E] transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        )}

        {/* Dropdown */}
        {isOpen && (
          <div
            className={`${
              inline ? "static" : "absolute top-full left-0 mt-2"
            } w-[280px] p-2 rounded-[14px] bg-[#111923]/90 backdrop-blur-[32px] z-50`}
          >
            <div className="flex gap-2">
              <div className="flex flex-col gap-2 flex-1">
                {/* Search */}
                <div className="flex items-center h-12 px-3 bg-[#0D131C] border border-[#55657E] rounded-lg">
                  <Search
                    className="w-6 h-6 text-[#55657E] mr-4"
                    strokeWidth={2}
                  />
                  <input
                    type="text"
                    placeholder="Default"
                    value={searchQuery}
                    onChange={handleSearchInputChange}
                    className="flex-1 bg-transparent text-[#55657E] placeholder-[#55657E] font-montserrat text-sm font-normal outline-none"
                  />
                </div>

                {/* Language Options - Using native scrollbar */}
                <div className="max-h-[300px] overflow-y-auto language-select-scroll">
                  {filteredLanguages.map((lang) => {
                    const isSelected = lang.code === selectedLanguage.code;
                    return (
                      <LanguageOption
                        key={lang.code}
                        lang={lang}
                        isSelected={isSelected}
                        onClick={handleLanguageClick}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

LanguageSelect.displayName = "LanguageSelect";

/**
 * 语言选项组件
 * 使用 React.memo 优化性能
 */
interface LanguageOptionProps {
  lang: Language;
  isSelected: boolean;
  onClick: (lang: Language) => void;
}

const LanguageOption: React.FC<LanguageOptionProps> = memo(
  ({ lang, isSelected, onClick }) => {
    const handleClick = useCallback(() => {
      onClick(lang);
    }, [lang, onClick]);

    return (
      <div
        onClick={handleClick}
        className={`flex items-center gap-4 w-full h-12 px-3 rounded-lg transition-colors mb-1 cursor-pointer select-none ${
          isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.04]"
        }`}
        onMouseDown={(e) => e.preventDefault()}
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <LanguageFlag code={lang.code} name={lang.name} />
        <span
          className={`font-montserrat text-sm font-bold truncate select-none ${
            isSelected ? "text-[#93ACD3]" : "text-[#55657E]"
          }`}
        >
          {lang.name}
        </span>
      </div>
    );
  }
);

LanguageOption.displayName = "LanguageOption";

export default LanguageSelect;
