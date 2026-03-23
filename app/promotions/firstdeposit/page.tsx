"use client";

import BetTemplate from "@/features/promotions/components/BetTemplate";
import { BlackButton, TDButton } from "@/components/ui";
import TabButton from "@/components/ui/Button/TabButton";
import AlertSquareIcon from "@/components/ui/icons/alert-square";
import CopyIcon from "@/components/ui/icons/copy";
import CurrencyNotes1Icon from "@/components/ui/icons/currency-notes-1";
import InfoCircleIcon from "@/components/ui/icons/info-circle";
import { useI18n } from "@/context/I18nProvider";

const FirstDepositPage = () => {
  const { t } = useI18n();
  const clickSubmit = () => {};

  const clickButton = () => {
    return;
  };
  const data = {
    heading: t("promotions.firstDepositBonus.heading"),
    title: {
      line1: t("promotions.firstDepositBonus.titleLine1"),
      line2: t("promotions.firstDepositBonus.titleLine2"),
    },
    background: "bg-[url('/images/banner/Banner02-1.jpg')]",
    submit: t("promotions.firstDepositBonus.submit"),
    onClick: clickSubmit,
    button: t("promotions.goToRecharge"),
    onButtonClick: clickButton,
  };

  const tasks = [2500, 3000, 400, 345300, 23400, 5670, 345300, 23400, 5670];
  return (
    <BetTemplate {...data}>
      <div className="p-4 bg-white-4 rounded-[12px] flex flex-col gap-4">
        <div className="text-[18px] font-bold text-white flex justify-center items-center">
          {t("promotions.activityFundApplication")}
        </div>
        <div className=" grid 2xl:grid-cols-3 items-center grid-cols-1 justify-center items-center rounded-[12px] pt-0 gap-4">
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="hidden 2xl:block" />
          <div className="rounded-[12px] p-4 bg-white-4 gap-4 flex justify-center items-center">
            <div className="w-full p-4 flex gap-4 flex-col relative">
              <InfoCircleIcon className="w-6 h-6 text-blue-bayoux absolute top-0 right-0" />
              <span className="font-normal text-[14px] text-white">
                {t("promotions.firstSingleTransaction")}
              </span>
              <span className="text-dodger-blue text-[14px]">20%</span>
              <div className="text-yellow-orange text-[24px]">20</div>
              <span className="font-normal text-[14px] text-casper">
                {t("promotions.highestGiftTurnoverMultiple")}{" "}
                <b className="text-white">10</b>
              </span>
            </div>
            <div>
              <TDButton
                type="blue"
                onClick={() => {}}
                className="w-[87px] h-[33px] gap-[10px] rounded-[8px] text-white text-[12px] font-bold"
              >
                <AlertSquareIcon className="w-4 h-4" />
                {t("promotions.claim")}
              </TDButton>
            </div>
          </div>
          <div className="hidden 2xl:block" />
        </div>
        <div className="p-4 rounded-[12px] bg-white-4 flex justify-center items-center text-[14px] text-casper">
          {t("promotions.eventCannotBeRepeated")
            .split("\n")
            .map((line, i) => (
              <span key={i}>
                {i > 0 && <br className="hidden lg:block" />}
                {line}
              </span>
            ))}
        </div>
      </div>

      <div className="bg-white-4 rounded-[12px] p-4 flex flex-col gap-4 mt-4 ">
        <div className="font-bold text-[18px] flex justify-center items-center text-white">
          {t("promotions.howToClaimBonus")}
        </div>
        <div className="grid xl:grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="p-8 flex flex-col gap-8 justify-between bg-white-4 rounded-[12px]">
            <div>
              <TabButton
                type="one"
                title={t("promotions.stepOne")}
                className="h-[23px] text-[12px] font-bold text-white"
              />
              <span className="text-[14px] text-casper font-bold pt-4">
                {t("promotions.newUserRegistration")}
              </span>
            </div>
            <div className="relative flex justify-center items-center">
              <img
                src="/images/Device.png"
                alt="phone"
                className="h-[224.03px]"
              />
              <div className="w-[320px] py-[10px] z-[999] pr-[9px] pl-[16px] bg-mirage absolute top-2/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-between items-center shadow-[0_8px_16px_#3389FF40] w-[312px] rounded-[16px]">
                <BlackButton className="">
                  <CurrencyNotes1Icon className="w-4 h-4" color="#1BB83D" />
                </BlackButton>
                <div>
                  <span className="text-casper text-[10px] block">
                    {t("promotions.rechargeSuccessful")}
                  </span>
                  <b className="text-malachite text-[18px] block">+5000.00</b>
                </div>
              </div>
              <div className="w-[276.88px] h-[58px] z-[99] py-[10px] pr-[9px] pl-[16px] bg-mirage-8a absolute top-3/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-between items-center shadow-[0_8px_16px_#3389FF40]  rounded-[16px]"></div>
              <div className="w-[239.56px] h-[58px] z-[9] py-[10px] pr-[9px] pl-[16px] bg-mirage-8a absolute top-[80%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex justify-between items-center shadow-[0_8px_16px_#3389FF40]  rounded-[16px]"></div>
            </div>
          </div>
          <div className="p-8 flex flex-col items-start gap-4 bg-white-4 rounded-[12px]">
            <TabButton
              type="one"
              title={t("promotions.stepTwo")}
              className="h-[23px] text-[12px] font-bold text-white"
            />
            <span className="text-[14px] text-casper font-bold">
              {t("promotions.receiveCorrespondingBonus")}
            </span>
            <div className="flex justify-center items-center">
              <img src="/images/Frame2.png" alt="phone" />
            </div>
          </div>
        </div>
        <div className="p-8 grid 2xl:grid-cols-[60%_40%] items-center grid-cols-1 gap-8 justify-between bg-white-4 rounded-[12px]">
          <div>
            <TabButton
              type="one"
              title={t("promotions.stepThree")}
              className="h-[23px] text-[12px] font-bold text-white"
            />
            <span className="text-[14px] text-casper font-bold pt-4">
              {t("promotions.newUserRegistration")}
            </span>
          </div>
          <div className="relative flex justify-center items-center">
            <img
              src="/images/Frame3.png"
              alt="phone"
              className="h-[224.03px]"
            />
          </div>
        </div>
        <div className="flex justify-center">
          <TDButton
            onClick={() => {}}
            type="blue"
            className="w-[217px] h-[42px] text-[14px] "
          >
            {t("promotions.goToRecharge")}
          </TDButton>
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
    </BetTemplate>
  );
};

export default FirstDepositPage;
