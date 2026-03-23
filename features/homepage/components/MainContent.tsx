"use client";

import React, {
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import mainContentData from "../../../main-content-data.json";
import { useSidebar } from "@/context/SidebarProvider";
import { useI18n } from "@/context/I18nProvider";
import { useGame } from "@/context/GameProvider";
import { mapGameToCard, mapTabToCategoryName } from "@/lib/game-mapper";
import { getCategoryIcon } from "@/lib/category-icons";
import { createShouldShowSection } from "../main-content/section-utils";
import { Swiper as SwiperType } from "swiper";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import {
  setMainBannerSlide,
  setNewLaunchesSlide,
  setLatestEarningsSlide,
  setGameManufacturersSlide,
} from "@/store/slices/carouselSlice";
import CasinoCard from "@/components/ui/cards/CasinoCard";
import RewardCard from "@/components/ui/cards/RewardCard";
import GameCard from "@/components/ui/cards/GameCard";
import { SuccessForm } from "@/components/auth/SuccessForm";
const SwiperSlider = dynamic(
  () => import("@/components/ui/slider/SwiperSlider"),
  {
    ssr: false,
    loading: () => null,
  }
);
const HomepageSections = dynamic(
  () => import("./HomepageSections").then((mod) => mod.HomepageSections),
  {
    ssr: false,
    loading: () => null,
  }
);
const GameGrid = dynamic(() => import("../main-content/GameGrid"), {
  ssr: false,
  loading: () => null,
});
const GameImageCard = dynamic(() => import("../main-content/GameImageCard"), {
  ssr: false,
  loading: () => null,
});

import EarningCard from "@/components/ui/cards/EarningCard";
import { GameBreakpoints } from "./HomepageSections";
import SectionHeader from "../main-content/SectionHeader";
const LatestBetsTable = dynamic(
  () => import("../main-content/LatestBetsTable"),
  {
    ssr: false,
    loading: () => null,
  }
);
import {
  generateHashGames,
  generateGameImages,
} from "@/lib/main-content-generators";
import {
  TAB_TO_VIEW_ALL_ROUTE,
  NEW_LAUNCHES_BREAKPOINTS,
  GAME_MANUFACTURERS_BREAKPOINTS,
} from "@/constants/homepage";

// Extract data from JSON
const {
  card1,
  card2,
  card3,
  cryptoCards,
  card4,
  card5,
  card6,
  card7,
  card9,
  latestBets,
  gameManufacturers,
} = mainContentData;

const extendedHashGames = generateHashGames();
const gameImages = generateGameImages();

const MainContent: React.FC = () => {
  const { activeGameCategory } = useSidebar();
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const { getGamesForCategory, fetchGamesByCategory, categories } = useGame();
  const [sectionsReady, setSectionsReady] = useState(false);
  const sectionsTriggerRef = useRef<HTMLDivElement | null>(null);

  // Redux state and dispatch
  const dispatch = useAppDispatch();
  const carouselState = useAppSelector((state) => state.carousel);

  // Get current tab and category from URL
  const currentTab = searchParams.get("tab");
  const categoryFromUrl = searchParams.get("category");

  // Map tab to category name and fetch games
  useEffect(() => {
    if (!sectionsReady) return;
    if (currentTab && currentTab !== "hash") {
      // Priority 1: Use category from URL if available (most reliable)
      // Priority 2: Try to map tab to category name
      // Priority 3: If no category in URL and no mapping, try to find category by tab in available categories
      let categoryName: string | null = null;

      if (categoryFromUrl) {
        // Use category name directly from URL
        categoryName = decodeURIComponent(categoryFromUrl);
      } else {
        // Fallback to mapping tab to category name
        categoryName = mapTabToCategoryName(currentTab, categories);

        // If mapping failed, try to find category by matching tab to category name
        if (!categoryName && categories && categories.length > 0) {
          // Try to find category where the name (case-insensitive) matches the tab
          const matchedCategory = categories.find(
            (cat) =>
              cat.name.toLowerCase().replace(/\s+/g, "-") ===
              currentTab.toLowerCase()
          );
          if (matchedCategory) {
            categoryName = matchedCategory.name;
          }
        }
      }

      if (categoryName) {
        fetchGamesByCategory(categoryName);
      }
    }
  }, [
    currentTab,
    categoryFromUrl,
    categories,
    fetchGamesByCategory,
    sectionsReady,
  ]);

  // Get games for current category
  const getCurrentCategoryGames = useMemo(() => {
    if (!currentTab || currentTab === "hash") {
      return [];
    }

    // Priority 1: Use category from URL if available
    // Priority 2: Try to map tab to category name
    let categoryName: string | null = null;

    if (categoryFromUrl) {
      categoryName = decodeURIComponent(categoryFromUrl);
    } else {
      categoryName = mapTabToCategoryName(currentTab, categories);
    }

    if (!categoryName) {
      return [];
    }

    const games = getGamesForCategory(categoryName);
    const mappedGames = games.map(mapGameToCard);

    return mappedGames;
  }, [currentTab, categoryFromUrl, getGamesForCategory, categories]);

  // Helper function to get category display labels

  // Carousel slide change handlers - memoized to prevent unnecessary re-renders
  const handleMainBannerSlideChange = useCallback(
    (swiper: SwiperType) => {
      dispatch(setMainBannerSlide(swiper.realIndex ?? swiper.activeIndex));
    },
    [dispatch]
  );

  const handleNewLaunchesSlideChange = useCallback(
    (swiper: SwiperType) => {
      dispatch(setNewLaunchesSlide(swiper.realIndex ?? swiper.activeIndex));
    },
    [dispatch]
  );

  const handleLatestEarningsSlideChange = useCallback(
    (swiper: SwiperType) => {
      dispatch(setLatestEarningsSlide(swiper.realIndex ?? swiper.activeIndex));
    },
    [dispatch]
  );

  const handleGameManufacturersSlideChange = useCallback(
    (swiper: SwiperType) => {
      dispatch(
        setGameManufacturersSlide(swiper.realIndex ?? swiper.activeIndex)
      );
    },
    [dispatch]
  );

  // Function to determine which sections to show based on query parameter
  // Uses utility function for better maintainability
  const shouldShowSection = useMemo(
    () =>
      createShouldShowSection(
        currentTab,
        categoryFromUrl,
        categories,
        getCurrentCategoryGames.length
      ),
    [currentTab, categoryFromUrl, categories, getCurrentCategoryGames.length]
  );

  const bannerCards = useMemo(
    () => [
      {
        button: t("banner.firstDepost.button"),
        image: "/images/banner/banner-first-depost.jpg",
        mainTitle: t("banner.firstDepost.mainTitle"),
        subTitle: t("banner.firstDepost.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.cryptoGame.button"),
        image: "/images/banner/banner-crypto-game.jpg",
        mainTitle: t("banner.cryptoGame.mainTitle"),
        subTitle: t("banner.cryptoGame.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.dailyDepost.button"),
        image: "/images/banner/banner-daily-depost.jpg",
        mainTitle: t("banner.dailyDepost.mainTitle"),
        subTitle: t("banner.dailyDepost.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.dailyQuests.button"),
        image: "/images/banner/banner-daily-quests.jpg",
        mainTitle: t("banner.dailyQuests.mainTitle"),
        subTitle: t("banner.dailyQuests.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.footerball.button"),
        image: "/images/banner/banner-footerball.jpg",
        mainTitle: t("banner.footerball.mainTitle"),
        subTitle: t("banner.footerball.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.hash.button"),
        image: "/images/banner/banner-hash.jpg",
        mainTitle: t("banner.hash.mainTitle"),
        subTitle: t("banner.hash.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.live.button"),
        image: "/images/banner/banner-live.jpg",
        mainTitle: t("banner.live.mainTitle"),
        subTitle: t("banner.live.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.rebate.button"),
        image: "/images/banner/banner-rebate.jpg",
        mainTitle: t("banner.rebate.mainTitle"),
        subTitle: t("banner.rebate.subTitle"),
        description: "",
        link: "#",
      },
      {
        button: t("banner.solts.button"),
        image: "/images/banner/banner-solts.jpg",
        mainTitle: t("banner.solts.mainTitle"),
        subTitle: t("banner.solts.subTitle"),
        description: "",
        link: "#",
      },
    ],
    [t]
  );

  // Simple render functions - no need for useCallback as they're not passed to memoized children
  const renderBannerSlide = (card: any, index: number) => (
    <RewardCard {...card} priority={index === 0} />
  );

  const renderCasinoCard = (card: any, index: number) => (
    <CasinoCard {...card} />
  );

  const renderGameCard = (card: any, index: number) => <GameCard {...card} />;

  const renderEarningCard = (card: any, index: number) => (
    <EarningCard {...card} />
  );

  // Memoize viewAllLink calculation
  const categoryViewAllLink = useMemo(() => {
    const routeFromTab =
      (currentTab && TAB_TO_VIEW_ALL_ROUTE[currentTab]) || null;

    if (routeFromTab) {
      return routeFromTab;
    }

    let derivedCategoryName: string | null = null;
    if (categoryFromUrl) {
      derivedCategoryName = decodeURIComponent(categoryFromUrl);
    } else if (currentTab) {
      derivedCategoryName = mapTabToCategoryName(currentTab, categories);
    }

    if (derivedCategoryName) {
      const normalized = derivedCategoryName.toLowerCase();
      if (normalized.includes("live")) return "/casino";
      if (normalized.includes("slot")) return "/slot";
      if (normalized.includes("future")) return "/futures";
      if (normalized.includes("crypto")) return "/crypto-games";
      if (normalized.includes("sport")) return "/sports";
      if (normalized.includes("table")) return "/table-games";
    }

    return currentTab ? `/${currentTab}` : "/";
  }, [currentTab, categoryFromUrl, categories]);

  // Lazy trigger: wait until banner area is viewed (or fallback) before loading heavy blocks
  useEffect(() => {
    if (sectionsReady) return;
    const fallback = setTimeout(() => setSectionsReady(true), 1500);
    if (typeof IntersectionObserver === "undefined") {
      setSectionsReady(true);
      return () => clearTimeout(fallback);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSectionsReady(true);
          observer.disconnect();
          clearTimeout(fallback);
        }
      },
      { rootMargin: "200px 0px" }
    );
    const node = sectionsTriggerRef.current;
    if (node) observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, [sectionsReady]);

  // Render lobby view
  return (
    <div
      className="w-full mx-auto overflow-x-hidden p-2 pt-6 lg:p-6"
      style={{ margin: "auto" }}
    >
      <SuccessForm isOpen={false} />

      {/* Main Banner Section */}
      <div className="lg:mb-16 mb-8 lg:mt-0 mt-[2rem]">
        <SwiperSlider
          key={`banner-swiper-${activeGameCategory}`}
          data={bannerCards}
          renderSlide={renderBannerSlide}
          slidesPerView="auto"
          slideClassName="!w-[min(486.76px,100%)]"
          showProgressBars={true}
          customPagination={true}
          initialSlide={carouselState.mainBannerCurrentSlide}
          onSlideChange={handleMainBannerSlideChange}
          carouselId="main-banner"
        />
      </div>

      {/* Lazy-load heavy sections when near viewport */}
      <div ref={sectionsTriggerRef} className="h-px w-full" />

      {/* Lobbypage Sections with SwiperSlider - only show on lobbypage */}
      {sectionsReady && !currentTab && (
        <HomepageSections
          card1={card1}
          card2={card2}
          card3={card3}
          card4={card4}
          card5={card5}
          card6={card6}
          cryptoCards={cryptoCards}
          extendedHashGames={extendedHashGames}
        />
      )}

      {/* Game Grid Sections for other pages */}
      {sectionsReady && currentTab && (
        <>
          {/* New Launches Section */}
          {shouldShowSection("new-launches") && (
            <div className="lg:mb-16 mb-8">
              <SectionHeader
                icon="/icons/Home.svg"
                title={t("games.new")}
                alt="lobby"
                count={card1.length}
                countLabel={t("app.all")}
              />
              <SwiperSlider
                key="new-launches-swiper"
                autoplay={false}
                data={card1}
                renderSlide={renderCasinoCard}
                slidesPerView={7}
                spaceBetween={12}
                breakpoints={NEW_LAUNCHES_BREAKPOINTS}
                showProgressBars={true}
                initialSlide={carouselState.newLaunchesCurrentSlide}
                onSlideChange={handleNewLaunchesSlideChange}
                carouselId="new-launches"
              />
            </div>
          )}
          {/* Hash Section - Special static category */}
          {shouldShowSection("hash") && (
            <div className="lg:mb-16 mb-8">
              <SectionHeader
                icon="/icons/Hash.svg"
                title={t("games.hashgames")}
                alt="hash"
                count={gameImages.length}
                countLabel={t("app.all")}
              />
              <GameGrid
                data={gameImages}
                renderCard={(card: any) => (
                  <GameImageCard key={card.id} {...card} />
                )}
                viewAllLink="/hash-games"
                viewAllLabel={t("app.viewall")}
              />
            </div>
          )}

          {/* Dynamic Category Section - for all categories from database */}
          {shouldShowSection("category") &&
            getCurrentCategoryGames.length > 0 && (
              <div className="lg:mb-16 mb-8">
                <SectionHeader
                  icon={getCategoryIcon(categoryFromUrl || currentTab || "")}
                  title={categoryFromUrl || currentTab || "Games"}
                  alt={currentTab || "games"}
                  count={getCurrentCategoryGames.length}
                  countLabel={t("app.all")}
                />
                <GameGrid
                  data={getCurrentCategoryGames}
                  renderCard={(card, index) => (
                    <CasinoCard key={index} {...(card as any)} />
                  )}
                  viewAllLink={categoryViewAllLink}
                  viewAllLabel={t("app.viewall")}
                />
              </div>
            )}
        </>
      )}

      {/* Latest Bets Section */}
      {sectionsReady && shouldShowSection("latest-bets") && (
        <LatestBetsTable latestBets={latestBets} />
      )}

      {/* Game Manufacturers Section */}
      {sectionsReady && shouldShowSection("game-manufacturers") && (
        <div className="lg:mb-16 mb-8">
          <SectionHeader
            icon="/icons/game.svg"
            title={t("app.gameProvider")}
            alt="gameProvider"
          />
          <SwiperSlider
            key={`game-manufacturers-swiper-${activeGameCategory}`}
            data={gameManufacturers}
            autoplay={false}
            renderSlide={renderGameCard}
            spaceBetween={12}
            slidesPerView={6}
            breakpoints={GAME_MANUFACTURERS_BREAKPOINTS}
            initialSlide={carouselState.gameManufacturersCurrentSlide}
            onSlideChange={handleGameManufacturersSlideChange}
            carouselId="game-manufacturers"
          />
        </div>
      )}

      {/* Latest earnings Section */}
      {sectionsReady && shouldShowSection("latest-earnings") && (
        <div className="lg:mb-16 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-4.5 font-bold flex items-center text-white ">
              {t("app.latestEarining")}
            </h2>
            <span className="font-bold flex items-center text-[14px] text-[#2283F6]">
              <span>{t("app.onlinePlayer")} 36</span>
            </span>
          </div>
          <SwiperSlider
            data={card7}
            autoplay={false}
            renderSlide={renderEarningCard}
            slidesPerView={7}
            spaceBetween={12}
            breakpoints={GameBreakpoints}
            initialSlide={carouselState.latestEarningsCurrentSlide}
            onSlideChange={handleLatestEarningsSlideChange}
            carouselId="latest-earnings"
          />
        </div>
      )}
    </div>
  );
};

export default MainContent;
