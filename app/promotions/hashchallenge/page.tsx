"use client";

import { useI18n } from "@/context/I18nProvider";
import BetTemplate from "@/features/promotions/components/BetTemplate";
import { BlackButton } from "@/components/ui";
import TaskCard from "@/components/ui/cards/TaskCard";
import CopyIcon from "@/components/ui/icons/copy";

const HashChallengePage = () => {
  const { t } = useI18n();
  const clickSubmit = () => {};

  const clickButton = () => {
    return;
  };
  const data = {
    heading: t("promotions.hashChallenge.heading"),
    title: {
      line1: t("promotions.hashChallenge.titleLine1"),
      line2: t("promotions.hashChallenge.titleLine2"),
    },
    background: "bg-[url('/images/banner/Banner02-1.jpg')]",
    submit: t("promotions.hashChallenge.submit"),
    onClick: clickSubmit,
    button: t("promotions.hashChallenge.button"),
    onButtonClick: clickButton,
  };

  const tasks = [2500, 3000, 400, 345300, 23400, 5670, 345300, 23400, 5670];
  return (
    <BetTemplate {...data}>
      <div className="p-4 grid grid-cols-1  lg:grid-cols-2 rounded-[12px] mb-8 bg-white-4 gap-4">
        {tasks.map((task, index) => (
          <TaskCard key={index} n={index + 1} price={task} />
        ))}
      </div>
      <div className="rounded-[12px] p-4 flex flex-col gap-2 bg-white-4">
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

export default HashChallengePage;
