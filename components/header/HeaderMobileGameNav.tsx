"use client";

import React, { useEffect, useRef, useMemo } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { Button } from "../ui";
import { useI18n } from "@/context/I18nProvider";
import { useGame } from "@/context/GameProvider";
import {
  getCategoryIcon,
  getCategoryI18nKey,
  getCategoryTabId,
} from "@/lib/category-icons";

interface MobileGameNavProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const MobileGameNav: React.FC<MobileGameNavProps> = ({
  activeTab,
  onTabChange,
}) => {
  const swiperRef = useRef<SwiperType | null>(null);
  const { t } = useI18n();
  const { categories } = useGame();

  const gameNavTabs = useMemo(() => {
    const lobby = {
      id: "lobby",
      label: t("games.lobby"),
      icon: "/icons/Home.svg",
    };
    const hash = {
      id: "hash",
      label: t("games.hashgames"),
      icon: "/icons/Hash.svg",
    };
    const categoryTabs = categories.map((c) => {
      const i18nKey = getCategoryI18nKey(c.name);
      return {
        id: getCategoryTabId(c.name),
        label: i18nKey ? t(i18nKey) : c.name,
        icon: getCategoryIcon(c.name, true),
      };
    });
    return [lobby, hash, ...categoryTabs];
  }, [t, categories]);

  useEffect(() => {
    const index = gameNavTabs.findIndex((t) => t.id === activeTab);
    if (swiperRef.current && index >= 0) {
      swiperRef.current.slideTo(index, 300);
    }
  }, [activeTab, gameNavTabs]);

  return (
    <div className="lg:hidden px-2 py-1">
      <Swiper
        modules={[FreeMode]}
        freeMode={true}
        slidesPerView="auto"
        spaceBetween={6}
        onSwiper={(inst) => {
          swiperRef.current = inst;
        }}
      >
        {gameNavTabs.map((tab, idx) => (
          <SwiperSlide key={tab.id} className="!w-auto">
            <Button
              onClick={() => {
                onTabChange(tab.id);
                swiperRef.current?.slideTo(idx, 250);
              }}
              variant={activeTab === tab.id ? "primary" : "secondary"}
              className="!h-8 !py-1 px-2 whitespace-nowrap min-w-fit"
            >
              <div className="flex flex-row items-center gap-2">
                <img
                  src={tab.icon}
                  alt={tab.label}
                  className="w-5 h-5 flex-shrink-0"
                />
                <span className="text-[0.8rem] font-bold">{tab.label}</span>
              </div>
            </Button>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};
