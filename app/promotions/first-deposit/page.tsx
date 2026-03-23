"use client";

import { useI18n } from "@/context/I18nProvider";
import BetTemplate from "@/features/promotions/components/BetTemplate";
import { BlackButton, TDButton } from "@/components/ui";
import TabButton from "@/components/ui/Button/TabButton";
import TXCard from "@/components/ui/cards/TXCard";
import { CopyBox } from "@/components/ui/CopyBox";
import CopyIcon from "@/components/ui/icons/copy";

const FirstDeposit1Page = () => {
  const { t } = useI18n();
  const clickSubmit = () => {};

  const socials = [
    "Telegram",
    "Facebook",
    "X",
    "Instagram",
    "WhatsApp",
    "Line",
    "Youtube",
    "Discord",
    "Tiktok",
    "qr-scan",
  ] as const;

  const clickButton = () => {
    return;
  };
  const data = {
    heading: t("promotions.firstDeposit1.heading"),
    title: {
      line1: t("promotions.firstDeposit1.titleLine1"),
      line2: t("promotions.firstDeposit1.titleLine2"),
    },
    background: "bg-[url('/images/banner/Banner12-1.jpg')]",
    submit: t("promotions.firstDeposit1.submit"),
    onClick: clickSubmit,
    button: t("promotions.firstDeposit1.button"),
    onButtonClick: clickButton,
  };

  const tasks = [2500, 3000, 400, 345300, 23400, 5670, 345300, 23400, 5670];
  return (
    <BetTemplate {...data}>
      <div className="p-4 bg-white-4 rounded-[12px] flex flex-col gap-4">
        <div className="text-[18px] font-bold text-white flex justify-center items-center">
          {t("promotions.activityFundApplication")}
        </div>
        <div className="pb-4 grid grid-cols-1 xl:grid-cols-3 2xl:grid-cols-6 justify-between items-center rounded-[12px]  gap-4">
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="30"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="100"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="500"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="1000"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="3000"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
          <TXCard
            title={t("promotions.firstDeposit1.additionalRewards")}
            fee="188U"
            value="5000"
            desc={
              <>{t("promotions.firstDeposit1.cumulativeNumberOfInvitees")}</>
            }
          />
        </div>
        <div className="p-4 rounded-[12px] flex justify-between items-center bg-white-8 flex justify-center items-center text-[14px] text-casper">
          <div>
            {t("promotions.firstDeposit1.totalNumberOfInvitees")}{" "}
            <b className="text-dodger-blue">0</b>
          </div>
          <div className="hidden md:block">
            {t("promotions.firstDeposit1.bonus")}{" "}
            <b className="text-dodger-blue"> 0U</b>
          </div>
        </div>
      </div>

      <div className="bg-white-4 rounded-[12px] p-4 flex flex-col gap-4 mt-4 ">
        <div className="font-bold text-[18px] flex justify-center items-center text-white">
          {t("promotions.howToClaimBonus")}
        </div>
        <div className="grid xl:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="p-8 flex flex-col gap-4 bg-white-4 rounded-[12px]">
            <div>
              <TabButton
                type="one"
                title={t("promotions.stepOne")}
                className="h-[23px] text-[12px] font-bold text-white"
              />
              <span className="text-[14px] text-casper font-bold pt-4">
                {t("promotions.firstDeposit1.copyInvitationLink")}
              </span>
            </div>
            <CopyBox className="bg-white-8">
              https://777OK.casino/?AgentCode=330395
            </CopyBox>
            <div className="flex justify-between flex-wrap gap-2">
              {socials.map((item) => (
                <div
                  key={item}
                  className="flex justify-center items-center w-9 h-9 bg-white-4 rounded-[8px] border-t border-white-4"
                >
                  <img
                    className="h-4 w-4 "
                    src={"/icons/social-icon/" + item + ".svg"}
                    alt="social"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="p-8 flex flex-col gap-4  bg-white-4 rounded-[12px]">
            <div className="flex flex-col gap-4 items-start">
              <TabButton
                type="one"
                title={t("promotions.stepTwo")}
                className="h-[23px] text-[12px] font-bold text-white"
              />
              <span className="text-[14px] text-casper font-bold">
                {t("promotions.firstDeposit1.assistFriendsComplete")}
              </span>
            </div>
            <div className="relative flex justify-center items-center">
              <img
                src="/images/Device1.png"
                className="h-[224.03px] mx-auto"
                alt="phone"
              />
              <div className="w-[320px] py-[10px] z-[999] pr-[9px] pl-[16px] bg-mirage absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/3 flex justify-between items-center shadow-[0_8px_16px_#3389FF40] w-[312px] rounded-[16px]">
                <img src="/images/logo.svg" alt="" />
                <div className="flex gap-2 relative">
                  <BlackButton
                    onClick={() => {}}
                    className="text-[12px] text-casper"
                  >
                    {t("auth.login")}
                  </BlackButton>
                  <TDButton
                    onClick={() => {}}
                    className="w-[85px] h-[33px] rounded-[8px] text-[12px]"
                    type="red"
                  >
                    {t("auth.register")}
                  </TDButton>
                  <img
                    src="/icons/cursor.svg"
                    alt="cursor"
                    className="rotate absolute left-[15%]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8 grid 2xl:grid-cols-[40%_60%] items-center grid-cols-1 gap-8 justify-between bg-white-4 rounded-[12px]">
          <div>
            <TabButton
              type="one"
              title={t("promotions.stepThree")}
              className="h-[23px] text-[12px] font-bold text-white"
            />
            <span className="text-[14px] text-casper font-bold pt-4">
              {t("promotions.firstDeposit1.unlockAdditionalRewards")}
            </span>
          </div>
          <div className="relative flex justify-center items-center">
            <img src="/images/Frame4.png" alt="phone" className="w-full" />
          </div>
        </div>

        <div className="rounded-[12px] p-4 flex flex-col gap-2 bg-white-4 rounded-[12px]">
          <h2 className="text-[18px] text-gallery">
            {t("promotions.rulesAndTerms")}
          </h2>
          <div className="text-[14px] font-bold text-white">
            <p>{t("promotions.eventVenue")}</p>
            <p>{t("promotions.eligible")}</p>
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
      </div>
    </BetTemplate>
  );
};

export default FirstDeposit1Page;
