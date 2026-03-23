"use client";

import { useI18n } from "@/context/I18nProvider";
import BetTemplate from "@/features/promotions/components/BetTemplate";
import { BlackButton } from "@/components/ui";
import DailyRewardCard from "@/components/ui/cards/DailyRewardCard";
import CopyIcon from "@/components/ui/icons/copy";

const CheckinRewardPage = () => {
  const { t } = useI18n();
  const clickSubmit = () => {};

  const data = {
    heading: t("promotions.checkinRewards.heading"),
    title: {
      line1: t("promotions.checkinRewards.titleLine1"),
      line2: t("promotions.checkinRewards.titleLine2"),
    },
    background: "bg-[url('/images/banner/Banner06-1.jpg')]",
    submit: t("promotions.checkinRewards.submit"),
    onClick: clickSubmit,
  };

  const rewards = ["1U", "2u", "5u", "5u", "5u", "5u", "24u + 18u"];
  return (
    <BetTemplate {...data}>
      <div className="p-4 bg-white-4 rounded-[12px] flex flex-col gap-4">
        <div className="text-[18px] font-bold text-white flex justify-center items-center">
          <span>{t("promotions.activityFundApplication")}</span>
        </div>
        <div className=" grid grid-cols-10 justify-between items-center rounded-[12px]  gap-4">
          {rewards.map((reward, index) => (
            <DailyRewardCard
              className={index > 4 ? "col-span-5" : "col-span-2"}
              reward={reward}
              key={index}
              date={index + 1}
            />
          ))}
        </div>
      </div>

      <div className="p-4 bg-white-4 rounded-[12px] flex flex-col mt-4 gap-4">
        <div className="text-[14px]  text-casper flex justify-center items-center w-[70%] mx-auto">
          <span>{t("promotions.checkinRewards.signInSeventhDay")}</span>
        </div>
        <div className=" grid grid-cols-1  2xl:grid-cols-3 justify-between items-center rounded-[12px]  gap-4">
          <div className="p-4 bg-white-4 rounded-[12px] flex flex-col items-center gap-4">
            <span className="text-white text-[14px] font-bold">
              <span>0Day</span>
            </span>
            <span className="text-dodger-blue text-[14px] font-bold">
              <span>{t("promotions.checkinRewards.continuousSignIns")}</span>
            </span>
          </div>
          <div className="p-4 bg-white-4 rounded-[12px] flex flex-col items-center gap-4">
            <span className="text-white text-[14px] font-bold">
              <span>0U</span>
            </span>
            <span className="text-dodger-blue text-[14px] font-bold">
              <span>{t("promotions.checkinRewards.rewardReceived")}</span>
            </span>
          </div>
          <div className="p-4 bg-white-4 rounded-[12px] flex flex-col 2xl:flex-row items-center gap-4">
            <div>
              <img src="/images/coins.svg" alt="coins" />
            </div>
            <div className="flex flex-col gap-4 items-center">
              <span className="text-white text-[14px] font-bold">65U</span>
              <span className="text-dodger-blue text-[14px] font-bold">
                {t("promotions.checkinRewards.rewardsToBeCollected")}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[12px] p-4 mt-4 flex flex-col gap-2 bg-white-4 rounded-[12px]">
        <h2 className="text-[18px] text-gallery">
          {t("promotions.rulesAndTerms")}
        </h2>
        <div className="text-[14px] font-bold text-white">
          <p>{t("promotions.eventVenue")} </p>
          <p>{t("promotions.eligible")} </p>
          <p>{t("promotions.promotionPeriod")}</p>
        </div>
        <div className="px-4 ">
          <ol className="text-casper text-[14px] list-decimal">
            <li className="pb-4">{t("promotions.rule1")}</li>

            <li className="pb-4">{t("promotions.rule2")}</li>

            <li className="pb-4">{t("promotions.rule3")}</li>

            <li className="pb-4">{t("promotions.rule4")}</li>
          </ol>
          <div className="py-16 flex justify-center">
            <BlackButton>
              <CopyIcon className="w-4 g-4" />
            </BlackButton>
          </div>
        </div>
      </div>
    </BetTemplate>
  );
};

export default CheckinRewardPage;
