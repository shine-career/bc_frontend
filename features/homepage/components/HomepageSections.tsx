"use client";

import React, { useEffect, useMemo } from "react";
import { useI18n } from "@/context/I18nProvider";
import { useGame } from "@/context/GameProvider";
import { mapGameToCard } from "@/lib/game-mapper";
import { getCategoryIcon } from "@/lib/category-icons";
import CasinoCard from "@/components/ui/cards/CasinoCard";
import HashCard from "@/components/ui/cards/HashCard";
import FutureCard from "@/components/ui/cards/FutureCard";
import SwiperSlider from "@/components/ui/slider/SwiperSlider";

// Section header component
const SectionHeader: React.FC<{
  icon: string;
  title: string;
  alt: string;
  count?: number;
}> = ({ icon, title, alt, count }) => {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-4.5 font-bold flex items-center text-white gap-2">
        <img className="grayscale" src={icon} alt={alt} />
        {title}
      </h2>
      {count && (
        <span className="cursor-pointer font-bold flex items-center text-[14px] text-[#2283F6]">
          <span>
            {t("app.all")} {count}
          </span>
        </span>
      )}
    </div>
  );
};

type GameBreakpointsProps = {
  [width: number]: { slidesPerView: number };
};

type GameBreakpointsTwoRows = {
  [width: number]: {
    slidesPerView: number;
    grid: {
      rows: 2;
      fill: "row";
    };
  };
};

export const GameBreakpoints: GameBreakpointsProps = {
  320: { slidesPerView: 3.3 },
  375: { slidesPerView: 3.3 },
  425: { slidesPerView: 3.3 },
  768: { slidesPerView: 6.3 },
  1024: { slidesPerView: 6.3 },
  1440: { slidesPerView: 8.3 },
  1640: { slidesPerView: 9.3 },
};

const GameBreakpointsTwoRows: GameBreakpointsTwoRows = {
  320: { slidesPerView: 3.3, grid: { rows: 2, fill: "row" } },
  375: { slidesPerView: 3.3, grid: { rows: 2, fill: "row" } },
  425: { slidesPerView: 3.3, grid: { rows: 2, fill: "row" } },
  768: { slidesPerView: 6.3, grid: { rows: 2, fill: "row" } },
  1024: { slidesPerView: 6.3, grid: { rows: 2, fill: "row" } },
  1440: { slidesPerView: 8.3, grid: { rows: 2, fill: "row" } },
  1640: { slidesPerView: 9.3, grid: { rows: 2, fill: "row" } },
};

const HashBreakpoints: GameBreakpointsProps = {
  320: { slidesPerView: 1.1 },
  375: { slidesPerView: 1.1 },
  425: { slidesPerView: 1.2 },
  768: { slidesPerView: 2.3 },
  1024: { slidesPerView: 2.3 },
  1440: { slidesPerView: 3.3 },
  1640: { slidesPerView: 4.3 },
};

const FutureBreakpoints: GameBreakpointsProps = {
  320: { slidesPerView: 2.3 },
  375: { slidesPerView: 2.3 },
  425: { slidesPerView: 3.8 },
  768: { slidesPerView: 5.3 },
  1024: { slidesPerView: 6.3 },
  1440: { slidesPerView: 7.3 },
};

// Homepage sections with SwiperSlider
export const HomepageSections: React.FC<{
  card1: any[];
  card2: any[];
  card3: any[];
  card4: any[];
  card5: any[];
  card6: any[];
  cryptoCards: any[];
  extendedHashGames: any[];
}> = ({
  card1,
  card2,
  card3,
  card4,
  card5,
  card6,
  cryptoCards,
  extendedHashGames,
}) => {
  const { t } = useI18n();
  const { categories, fetchGamesByCategory, getGamesForCategory, games } =
    useGame();

  // Fetch games for ALL categories from database on mount
  useEffect(() => {
    if (categories && categories.length > 0) {
      // Fetch games for ALL categories in the database
      categories.forEach((category) => {
        fetchGamesByCategory(category.name);
      });
    }
  }, [categories, fetchGamesByCategory]);

  // Get all categories with their games
  // Filter out categories that have no games and deduplicate by category name
  const categoriesWithGames = useMemo(() => {
    if (!categories || categories.length === 0) return [];

    // Deduplicate categories by name (case-insensitive)
    const uniqueCategories = new Map<string, (typeof categories)[0]>();
    categories.forEach((category) => {
      const normalizedName = category.name.toUpperCase().trim();
      // Keep the first occurrence of each category name
      if (!uniqueCategories.has(normalizedName)) {
        uniqueCategories.set(normalizedName, category);
      }
    });

    return Array.from(uniqueCategories.values())
      .map((category) => {
        const categoryGames = getGamesForCategory(category.name);

        // Deduplicate games by gameCode or id BEFORE mapping to cards
        // This ensures each game appears only once per category
        const uniqueGamesMap = new Map<
          string | number,
          (typeof categoryGames)[0]
        >();
        categoryGames.forEach((game) => {
          // Use gameCode as primary key, fallback to id
          const uniqueKey = game.gameCode || game.id;
          if (!uniqueGamesMap.has(uniqueKey)) {
            uniqueGamesMap.set(uniqueKey, game);
          }
        });

        // Convert to array and map to card format
        const uniqueGames = Array.from(uniqueGamesMap.values());
        const mappedGames = uniqueGames.map(mapGameToCard);

        return {
          category,
          games: mappedGames,
          icon: getCategoryIcon(category.name),
        };
      })
      .filter((item) => item.games.length > 0) // Only show categories that have games
      .sort((a, b) => {
        // Sort by category name for consistent display
        return a.category.name.localeCompare(b.category.name);
      });
  }, [categories, getGamesForCategory, games]);

  // Helper function to duplicate data for two rows
  const duplicateDataForTwoRows = (data: any[]) => {
    return [...data, ...data];
  };

  return (
    <>
      {/* New Launches Section */}
      <div className="lg:mb-16 mb-8">
        <SectionHeader
          icon="/icons/Home.svg"
          title={t("games.new")}
          alt="lobby"
          count={card1.length}
        />
        <SwiperSlider
          key="homepage-new-launches-swiper"
          autoplay={false}
          data={card1}
          renderSlide={(card, index) => <CasinoCard {...card} />}
          slidesPerView={7}
          spaceBetween={8}
          breakpoints={GameBreakpoints}
          showProgressBars={true}
        />
      </div>
      {/* Hash Section - Static data */}
      <div className="lg:mb-16 mb-8">
        <SectionHeader
          icon="/icons/Hash.svg"
          title={t("games.hashgames")}
          alt="hash"
          count={extendedHashGames.length}
        />
        <SwiperSlider
          key="homepage-hash-games-swiper"
          data={extendedHashGames}
          renderSlide={(card, index) => (
            <HashCard key={index} {...(card as any)} />
          )}
          slidesPerView={7}
          spaceBetween={8}
          breakpoints={HashBreakpoints}
          showProgressBars={true}
          autoplay={false}
        />
      </div>

      {/* P/F Futures Section - Static data */}
      <div className="lg:mb-16 mb-8">
        <SectionHeader
          icon="/icons/Futures1.svg"
          title={t("games.pfFutures")}
          alt="future"
          count={cryptoCards.length}
        />
        <SwiperSlider
          key="homepage-futures-swiper"
          data={cryptoCards}
          renderSlide={(card, index) => (
            <FutureCard key={index} {...(card as any)} />
          )}
          slidesPerView={7}
          spaceBetween={8}
          breakpoints={FutureBreakpoints}
          showProgressBars={true}
          autoplay={false}
        />
      </div>

      {/* Dynamic Category Sections - All categories from database */}
      {categoriesWithGames.map(({ category, games: categoryGames, icon }) => {
        // Determine if this category should use two-row layout
        // Live Casino and Slots typically use two rows
        const useTwoRows =
          category.name.toUpperCase() === "LIVE_CASINO" ||
          category.name.toUpperCase() === "SLOT" ||
          category.name.toLowerCase().includes("live") ||
          category.name.toLowerCase().includes("slot");

        // Create a unique key for this category section
        const categoryKey = `category-${category.id || category.name.toLowerCase().replace(/\s+/g, "-")}`;

        return (
          <div key={categoryKey} className="lg:mb-16 mb-8">
            <SectionHeader
              icon={icon}
              title={category.name}
              alt={category.name.toLowerCase()}
              count={categoryGames.length}
            />
            <SwiperSlider
              key={`homepage-${categoryKey}-swiper`}
              data={categoryGames}
              renderSlide={(card, index) => (
                <CasinoCard
                  key={`${categoryKey}-card-${index}`}
                  {...(card as any)}
                />
              )}
              slidesPerView={7}
              spaceBetween={8}
              grid={useTwoRows ? { rows: 2, fill: "row" } : undefined}
              breakpoints={
                useTwoRows ? GameBreakpointsTwoRows : GameBreakpoints
              }
              showProgressBars={true}
              autoplay={false}
            />
          </div>
        );
      })}
    </>
  );
};
