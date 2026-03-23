"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import mainContentData from "../../main-content-data.json";
import { useModal } from "@/context/ModalProvider";
import { useI18n } from "@/context/I18nProvider";
import { Game, useGame } from "@/context/GameProvider";
import { mapGameToCard, mapTabToCategoryName } from "@/lib/game-mapper";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setGameManufacturersSlide,
  setLatestEarningsSlide,
} from "@/store/slices/carouselSlice";
import CasinoCard from "@/components/ui/cards/CasinoCard";
import GameCard from "@/components/ui/cards/GameCard";
import EarningCard from "@/components/ui/cards/EarningCard";
import SwiperSlider from "@/components/ui/slider/SwiperSlider";
import { Swiper as SwiperType } from "swiper";
import { Icon } from "@iconify/react";
import { X } from "lucide-react";
import {
  StatusDropdown,
  StatusDropdownTrigger,
  StatusDropdownContent,
  StatusDropdownItem,
} from "@/components/ui/StatusDropdown";
import { SuccessForm } from "@/components/auth/SuccessForm";
import { GameBreakpoints } from "@/features/homepage/components/HomepageSections";
import { STATUS_OPTION_KEYS } from "@/constants/homepage";

const { latestBets, gameManufacturers, card7 } = mainContentData;

type StatusKey = (typeof STATUS_OPTION_KEYS)[number];

type ViewAllCategoryPageProps = {
  tab: string;
  icon: string;
  titleKey?: string;
  titleFallback?: string;
  gameLinkBuilder?: (game: Game) => string | null;
};

const ViewAllCategoryPage: React.FC<ViewAllCategoryPageProps> = ({
  tab,
  icon,
  titleKey,
  titleFallback,
  gameLinkBuilder,
}) => {
  const { t } = useI18n();
  const { categories, fetchGamesByCategory, getGamesForCategory, loading } =
    useGame();
  const [categoryName, setCategoryName] = useState<string | null>(null);

  useEffect(() => {
    const mapped = mapTabToCategoryName(tab, categories);
    if (mapped) {
      setCategoryName(mapped);
      fetchGamesByCategory(mapped);
    }
  }, [tab, categories, fetchGamesByCategory]);

  const games = useMemo(() => {
    if (!categoryName) {
      return [];
    }
    return getGamesForCategory(categoryName);
  }, [categoryName, getGamesForCategory]);

  const title = titleKey ? t(titleKey) : titleFallback || "";

  const renderGameCard = (game: Game, index: number) => {
    const cardProps = mapGameToCard(game);
    const cardNode = <CasinoCard {...cardProps} />;
    const key = game.gameCode || game.id || index;
    const href = gameLinkBuilder?.(game);

    if (href) {
      return (
        <Link key={key} href={href}>
          {cardNode}
        </Link>
      );
    }

    return (
      <div key={key} className="h-full">
        {cardNode}
      </div>
    );
  };

  return (
    <div
      className="p-2 lg:px-6 w-full max-w-[1920px] mx-auto"
      style={{ margin: "auto" }}
    >
      <SuccessForm isOpen={false} />

      <FilteredPageHeader title={title} icon={icon} count={games.length} />

      {loading && games.length === 0 ? (
        <div className="py-8 text-center text-sm text-[#A7B5CA]">
          {t("app.loading") || "Loading games..."}
        </div>
      ) : (
        <GameGrid games={games} renderCard={renderGameCard} />
      )}

      <LatestBetsSection />
      <GameManufacturersSection />
      <LatestEarningsSection />
    </div>
  );
};

export default ViewAllCategoryPage;

// ----- Shared Sections -----

const LatestBetsSection: React.FC = () => {
  const { t } = useI18n();
  const [selectedStatus, setSelectedStatus] = useState<StatusKey>(
    STATUS_OPTION_KEYS[0]
  );

  return (
    <>
      <div className="text-4.5 font-bold flex items-center w-full justify-between text-white mb-4 gap-2">
        <span>{t("app.latestBetting")}</span>
        <StatusDropdown>
          <StatusDropdownTrigger className="bg-[#2A3546] border-none ring-0 focus:ring-0 outline-none">
            {t(selectedStatus)}
          </StatusDropdownTrigger>
          <StatusDropdownContent
            className="bg-[#2A3546] border-none"
            align="center"
          >
            {STATUS_OPTION_KEYS.map((statusKey) => (
              <StatusDropdownItem
                key={statusKey}
                onClick={() => setSelectedStatus(statusKey)}
              >
                {t(statusKey)}
              </StatusDropdownItem>
            ))}
          </StatusDropdownContent>
        </StatusDropdown>
      </div>

      <div
        className={`grid lg:md:grid-cols-[15%_15%_20%_15%_25%_10%] grid-cols-[20%_20%_20%_40%] gap-[6px] lg:px-8 px-[6px] ${
          selectedStatus !== STATUS_OPTION_KEYS[1]
            ? "grid-cols-[20%_20%_20%_40%]"
            : "grid-cols-[30%_30%_40%]"
        } `}
      >
        <div className="text-left text-sm font-bold py-2 text-white">
          {t("games.title")}
        </div>
        <div className="text-left text-sm font-bold py-2 text-white">
          {t("games.player")}
        </div>
        <div className="text-left text-sm hidden md:lg:block font-bold py-2 text-white">
          {t("games.betTime")}
        </div>
        <div className="text-left text-sm hidden md:lg:block font-bold py-2 truncate text-white">
          {t("games.betAmount")}
        </div>
        <div className="text-left text-sm font-bold py-2 text-white">
          {t("games.multiplier")}
        </div>
        {selectedStatus !== STATUS_OPTION_KEYS[1] && (
          <div className="text-left text-sm font-bold py-2 text-white">
            {t("games.payout")}
          </div>
        )}
      </div>

      <div className="w-full relative h-[462px] z-[-1] lg:mb-16 mb-8">
        <SwiperSlider
          data={latestBets}
          allowTouchMove={false}
          renderSlide={(bet, index) => (
            <div
              className={`bg-[#1C2532] lg:px-8 gap-[6px] px-[6px] w-full grid lg:md:grid-cols-[15%_15%_20%_15%_25%_10%] grid-cols-[20%_20%_20%_40%] rounded-[16px] h-[48px] overflow-hidden mb-[6px] ${
                selectedStatus !== STATUS_OPTION_KEYS[1]
                  ? "grid-cols-[20%_20%_20%_40%]"
                  : "grid-cols-[30%_30%_40%]"
              } items-center`}
              key={index}
            >
              <div className="text-white flex text-[12px] font-bold truncate items-center gap-2">
                <img
                  src="/images/gameLogo.png"
                  alt="game"
                  className="w-6 h-6"
                />
                {bet.game}
              </div>
              <div className="text-gray-300 text-[12px] font-bold truncate flex items-center gap-2">
                <img
                  src="/images/avatar(1).png"
                  alt="avatar"
                  className="w-6 h-6 hidden md:lg:block"
                />
                {bet.player}
              </div>
              <div className="text-gray-300 text-[12px] hidden md:lg:flex items-center font-bold truncate">
                {bet.time}
              </div>
              <div className="text-gray-300 text-[12px] hidden md:lg:flex font-bold truncate items-center gap-2">
                <img
                  src="/icons/coin-icon/BTC.svg"
                  alt="coin"
                  className="w-6 h-6"
                />
                {bet.bet}
              </div>
              {selectedStatus !== STATUS_OPTION_KEYS[1] && (
                <div className="text-[#2283F6] text-[12px] font-bold truncate flex items-center">
                  {bet.multiplier}
                </div>
              )}
              <div className="text-green-400 text-[12px] font-bold truncate flex items-center gap-2">
                {bet.payout}
                <div className="rounded-[8px] overflow-hidden !w-6 !h-6">
                  <img
                    src="/icons/coin-icon/BTC.svg"
                    alt="coin"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>
          )}
          direction="vertical"
          slidesPerView={9.1}
          spaceBetween={6}
          autoplayDelay={1500}
          className="h-full"
        />
        <div className="absolute bottom-0 left-0 w-full h-[254px] bg-gradient-to-b z-[30] from-transparent to-[#111923] pointer-events-none"></div>
      </div>
    </>
  );
};

const GameManufacturersSection: React.FC = () => {
  const swiperRef = useRef<SwiperType | null>(null);
  const dispatch = useAppDispatch();
  const carouselState = useAppSelector((state) => state.carousel);
  const { t } = useI18n();

  const handleGameManufacturersSlideChange = (swiper: SwiperType) => {
    dispatch(setGameManufacturersSlide(swiper.realIndex ?? swiper.activeIndex));
  };

  return (
    <div className="lg:mb-16 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-4.5 font-bold flex items-center text-white gap-2">
          <img className="grayscale" src="/icons/game.svg" alt="gameProvider" />
          {t("app.gameProvider")}
        </h2>
        <div className="flex justify-end">
          <div
            className="hover:bg-gray-600 active:bg-gray-600 w-9 h-9 flex items-center justify-center rounded-l-lg transition-colors cursor-pointer"
            onClick={() => swiperRef.current?.slidePrev()}
          >
            <Icon icon="mdi:chevron-left" className="text-white text-[24px]" />
          </div>
          <div
            className="hover:bg-gray-600 active:bg-gray-600 w-9 h-9 flex items-center justify-center rounded-r-lg transition-colors cursor-pointer"
            onClick={() => swiperRef.current?.slideNext()}
          >
            <Icon icon="mdi:chevron-right" className="text-white text-[24px]" />
          </div>
        </div>
      </div>
      <div className="flex gap-4 overflow-x-auto">
        <SwiperSlider
          data={gameManufacturers}
          renderSlide={(manufacturer, index) => (
            <GameCard
              key={index}
              {...manufacturer}
              gameCount={manufacturer.gamesCount}
            />
          )}
          slidesPerView={4.4}
          spaceBetween={12}
          breakpoints={{
            320: { slidesPerView: 1.2 },
            375: { slidesPerView: 1.4 },
            425: { slidesPerView: 1.8 },
            768: { slidesPerView: 3.6 },
            1024: { slidesPerView: 4.2, spaceBetween: 20 },
            1440: { slidesPerView: 4.8 },
          }}
          navigationRef={swiperRef}
          initialSlide={carouselState.gameManufacturersCurrentSlide}
          onSlideChange={handleGameManufacturersSlideChange}
          carouselId="game-manufacturers"
        />
      </div>
    </div>
  );
};

const LatestEarningsSection: React.FC = () => {
  const dispatch = useAppDispatch();
  const carouselState = useAppSelector((state) => state.carousel);
  const { t } = useI18n();

  const handleLatestEarningsSlideChange = (swiper: SwiperType) => {
    dispatch(setLatestEarningsSlide(swiper.realIndex ?? swiper.activeIndex));
  };

  return (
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
        renderSlide={(card, index) => <EarningCard {...card} />}
        slidesPerView={7}
        spaceBetween={12}
        breakpoints={GameBreakpoints}
        initialSlide={carouselState.latestEarningsCurrentSlide}
        onSlideChange={handleLatestEarningsSlideChange}
        carouselId="latest-earnings"
      />
    </div>
  );
};

const GameGrid: React.FC<{
  games: Game[];
  renderCard: (game: Game, index: number) => React.ReactNode;
}> = ({ games, renderCard }) => (
  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 pb-4">
    {games.map((game, index) => renderCard(game, index))}
  </div>
);

const FilteredPageHeader: React.FC<{
  title: string;
  icon: string;
  count: number;
}> = ({ title, icon, count }) => {
  const { openGameProviderModal, openChooseModal } = useModal();
  const { t } = useI18n();
  const [isOpenSearch, setIsOpenSearch] = useState(true);

  const toggleOpenSearch = () => setIsOpenSearch((prev) => !prev);

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4 [@media(max-width:1024px)]:mt-[-4px]">
        <div className="bg-[rgba(255,255,255,0.08)] rounded-lg p-[7px]">
          <h1 className="text-white text-[14px] font-bold flex items-center gap-2">
            <img src={icon} className="w-6 hidden lg:block h-6" alt="game" />
            {title}{" "}
            <span className="text-[#2283F6] text-[12px] bg-[#111923] px-2 py-0.5 rounded-[4px]">
              {count}
            </span>
          </h1>
        </div>
        <div
          onClick={toggleOpenSearch}
          className="p-[10px] bg-[#111923] lg:hidden lg:bg-[rgba(255,255,255,0.04)] flex gap-1 items-center lg:w-50 rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors"
        >
          {!isOpenSearch ? (
            <X className="w-[18px] h-[18px] text-white" />
          ) : (
            <img
              src="/icons/search.svg"
              alt="search"
              className="w-[18px] h-[18px]"
            />
          )}
          <span className="text-[#A7B5CA] hidden lg:block text-sm">
            {t("app.search")}
          </span>
        </div>
        <div className="flex gap-4 [@media(max-width:1024px)]:hidden">
          <div
            onClick={openGameProviderModal}
            className="hidden lg:flex w-50 items-center justify-between h-12 px-3 bg-[rgba(255,255,255,0.04)] rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors cursor-pointer"
          >
            <span className="text-[#A7B5CA] text-sm">
              {t("games.providers")}
            </span>
            <svg
              className="w-4 h-4 text-[#A7B5CA]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>

          <div
            onClick={openChooseModal}
            className="hidden lg:flex w-50 items-center justify-between h-12 px-3 bg-[rgba(255,255,255,0.04)] rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors cursor-pointer"
          >
            <span className="text-casper text-sm">{t("app.all")}</span>
            <svg
              className="w-4 h-4 text-casper"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
          <div
            onClick={toggleOpenSearch}
            className="p-[10px] bg-[#111923] lg:bg-[rgba(255,255,255,0.04)] flex gap-1 items-center lg:w-50 rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors"
          >
            <img
              src="/icons/search.svg"
              alt="search"
              className="w-[18px] h-[18px]"
            />
            <span className="text-[#A7B5CA] hidden lg:block text-sm">
              {t("app.search")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex xl:hidden items-center gap-3">
        {isOpenSearch ? (
          <>
            <div
              onClick={openGameProviderModal}
              className="flex w-[50%] items-center justify-between h-10 px-3 bg-[rgba(255,255,255,0.04)] rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors cursor-pointer"
            >
              <span className="text-[#A7B5CA] text-sm">
                {t("games.providers")}
              </span>
              <svg
                className="w-4 h-4 text-[#A7B5CA]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>

            <div
              onClick={openChooseModal}
              className="flex w-[50%] items-center justify-between h-10 px-3 bg-[rgba(255,255,255,0.04)] rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors cursor-pointer"
            >
              <span className="text-[#A7B5CA] text-sm">{t("app.all")}</span>
              <svg
                className="w-4 h-4 text-[#A7B5CA]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </>
        ) : (
          <div className="flex w-full items-center gap-2 h-10 px-3 bg-[rgba(255,255,255,0.04)] rounded-lg hover:bg-[rgba(255,255,255,0.08)] transition-colors">
            <img
              src="/icons/search.svg"
              alt="search"
              className="w-[18px] h-[18px] flex-shrink-0"
            />
            <input
              type="text"
              placeholder={t("app.search")}
              className="flex-1 bg-transparent text-[#A7B5CA] text-sm placeholder:text-[#A7B5CA] border-none outline-none min-w-0"
            />
          </div>
        )}
      </div>
    </div>
  );
};
