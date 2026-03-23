import React, { useCallback, useState } from "react";
import { useI18n } from "@/context/I18nProvider";
import SwiperSlider from "@/components/ui/slider/SwiperSlider";
import {
  StatusDropdown,
  StatusDropdownTrigger,
  StatusDropdownContent,
  StatusDropdownItem,
} from "@/components/ui/StatusDropdown";
import { STATUS_OPTION_KEYS } from "@/constants/homepage";

type StatusKey = (typeof STATUS_OPTION_KEYS)[number];

type LatestBetsTableProps = {
  latestBets: any[];
};

const LatestBetsTable: React.FC<LatestBetsTableProps> = ({ latestBets }) => {
  const { t } = useI18n();
  const [selectedStatus, setSelectedStatus] = useState<StatusKey>(
    STATUS_OPTION_KEYS[0]
  );

  const renderBetSlide = useCallback(
    (bet: any) => (
      <div
        className={`bg-[#1C2532] lg:px-8 gap-[6px] px-[6px] w-full grid lg:md:grid-cols-[15%_15%_20%_15%_25%_10%] grid-cols-[20%_20%_20%_40%] rounded-[16px] h-[48px] overflow-hidden mb-[6px] ${
          selectedStatus !== STATUS_OPTION_KEYS[1]
            ? "grid-cols-[20%_20%_20%_40%]"
            : "grid-cols-[30%_30%_40%]"
        } items-center`}
      >
        <div className="text-white flex text-[12px] font-bold truncate items-center gap-2">
          <img src="/images/gameLogo.png" alt="game" className="w-6 h-6" />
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
          <img src="/icons/coin-icon/BTC.svg" alt="coin" className="w-6 h-6" />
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
    ),
    [selectedStatus]
  );

  return (
    <>
      <div className="text-4.5 font-bold flex items-center w-full justify-between text-white mb-4  gap-2">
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
        className={` grid lg:md:grid-cols-[15%_15%_20%_15%_25%_10%] grid-cols-[20%_20%_20%_40%] gap-[6px] lg:px-8 px-[6px] ${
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
          renderSlide={renderBetSlide}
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

export default LatestBetsTable;
