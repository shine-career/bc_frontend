"use client";

import React, { useEffect, useRef, useState } from "react";
import { BlackButton } from "../ui";
import LanguageSelect from "../ui/LanguageSelect";
import { NotificationButton, MessageButton } from "./HeaderButtons";
import { ProfileButton } from "./HeaderProfileButton";
import { useLanguage } from "@/context/LanguageProvider";
import { useOverlay } from "@/context/OverlayProvider";

interface HeaderUtilitySectionProps {
  isLoggedIn: boolean;
}

export const UtilitySection: React.FC<HeaderUtilitySectionProps> = ({
  isLoggedIn,
}) => {
  const [showLang, setShowLang] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const { currentLanguage, setCurrentLanguage } = useLanguage();
  const { openNotifications } = useOverlay();

  // 移除外部点击处理，让 LanguageSelect 自己处理
  // 这样可以避免双重处理导致的冲突

  // 移除 overflow 锁定
  // 语言选择器是简单的下拉菜单，不需要锁定 body 滚动
  // 这样可以避免与 LayoutContent 的样式清理逻辑冲突

  // 修改点击行为：每次点击只执行一个动作（打开或关闭）
  // 如果当前关闭，则打开；如果当前打开，则关闭
  const handleToggleLang = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止事件冒泡，避免与 LanguageSelect 的点击外部处理冲突
    setShowLang((prev) => !prev);
  };

  return (
    <div className="flex items-center gap-2" ref={wrapperRef}>
      <div className="relative lg:block hidden">
        <div ref={buttonRef}>
          <BlackButton onClick={handleToggleLang}>
            <img
              src={`/icons/flag-icon/${
                currentLanguage.code === "en" ? "uk" : currentLanguage.code
              }.svg`}
              className="h-4"
              alt="flag"
            />
          </BlackButton>
        </div>
        {showLang && (
          <div className="absolute right-0 top-full mt-2 z-[1000]">
            <LanguageSelect
              open
              triggerless
              excludeRef={buttonRef} // 排除按钮区域，避免点击按钮时关闭下拉菜单
              onRequestClose={() => setShowLang(false)}
              onChange={(lang) => {
                setCurrentLanguage({
                  code: lang.code,
                  name: lang.name,
                });
                // 选择语言后关闭下拉菜单
                setShowLang(false);
              }}
            />
          </div>
        )}
      </div>
      {isLoggedIn && <NotificationButton onClick={openNotifications} />}
      <MessageButton />
      {isLoggedIn && <ProfileButton />}
    </div>
  );
};
