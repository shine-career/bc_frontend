"use client";

import { useI18n } from "@/context/I18nProvider";
import BetTemplate from "@/features/promotions/components/BetTemplate";
import { BlackButton } from "@/components/ui";
import TabButton from "@/components/ui/Button/TabButton";
import CopyIcon from "@/components/ui/icons/copy";

const EnergyBankPage = () => {
  const { t } = useI18n();
  const clickSubmit = () => {};

  const clickButton = () => {
    return;
  };
  const data = {
    heading: t("promotions.energyBank.heading"),
    title: {
      line1: t("promotions.energyBank.titleLine1"),
      line2: t("promotions.energyBank.titleLine2"),
    },
    background: "bg-[url('/images/banner/Banner07-1.jpg')]",
    submit: t("promotions.energyBank.submit"),
    onClick: clickSubmit,
    button: t("promotions.energyBank.button"),
    onButtonClick: clickButton,
  };

  const tasks = [2500, 3000, 400, 345300, 23400, 5670, 345300, 23400, 5670];
  return (
    <BetTemplate {...data}>
      <div className="flex flex-col 2xl:flex-row gap-4">
        <div className="2xl:p-8 p-4 w-full rounded-[12px] overflow-hidden bg-white-4 flex items-center flex-col gap-4">
          <span className="text-white font-bold text-[22px]">
            {t("promotions.energyBank.amountPerBet")}{" "}
            <span className="text-yellow-orange">≥50U</span>
          </span>
          <span className="text-casper text-[14px]">
            {t("promotions.energyBank.awardTronEnergy")}
          </span>
        </div>
        <div className="2xl:p-8 p-4  w-full rounded-[12px] overflow-hidden bg-white-4 flex items-center flex-col gap-4">
          <span className="text-white font-bold text-[22px]">
            <span className="text-yellow-orange">≥50U </span>{" "}
            {t("promotions.energyBank.freeWithEveryBet")}{" "}
          </span>
          <span className="text-casper text-[14px]">
            {t("promotions.energyBank.awardTronEnergy")}
          </span>
        </div>
      </div>
      <div className="bg-white-4 rounded-[12px] p-4 flex flex-col gap-4 mt-4 ">
        <div className="font-bold text-[18px] flex justify-center items-center text-white">
          {t("promotions.howToClaimBonus")}
        </div>
        <div className="grid xl:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="p-8 flex flex-col gap-8  bg-white-4 rounded-[12px]">
            <div>
              <TabButton
                type="one"
                title={t("promotions.stepOne")}
                className="h-[23px] text-[12px] font-bold text-white"
              />
              <span className="text-[14px] text-casper font-bold pt-4">
                {t("promotions.energyBank.placeSingleBet")}
              </span>
            </div>
            <div className="relative flex h-full justify-center items-center">
              <img src="/images/Frame5.png" alt="phone" className="h-[140px]" />
            </div>
          </div>
          <div className="p-8 flex flex-col items-start gap-4 bg-white-4 rounded-[12px]">
            <TabButton
              type="one"
              title={t("promotions.stepTwo")}
              className="h-[23px] text-[12px] font-bold text-white"
            />
            <span className="text-[14px] text-casper font-bold">
              {t("promotions.energyBank.whenEnergyInAccount")}
            </span>
            <div className="flex justify-center items-center flex items-center justify-center w-full relative">
              <img
                src="/images/Device6.png"
                className="h-[225px]"
                alt="phone"
              />
              <div className="flex w-[255px] absolute top-1/2 left-1/2 transform translate-y-1/2 -translate-x-1/2">
                <div className="w-full h-[49px] rounded-[16px] border-l-[3px] border-t-[1px] shadow-[0_8px_16px_#3389FF40] bg-mirage flex items-center justify-center text-casper text-[14px] font-bold border-t-casper border-l-malachite">
                  {t("promotions.energyBank.feeExemption")}
                </div>
                <img
                  src="/images/percent.png"
                  alt="percent"
                  className="w-[84.85px] ml-[-15px] h-[84.85px]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[12px] p-4 flex flex-col gap-2 bg-white-4 rounded-[12px]">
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
      </div>
      <div className="rounded-[12px] mt-4 p-4 flex flex-col gap-2 bg-white-4 rounded-[12px]">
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

export default EnergyBankPage;
