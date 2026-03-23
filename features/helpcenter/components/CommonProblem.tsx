import React, { useState, useMemo } from "react";
import ChevronDownIcon from "@/components/ui/icons/chevron-down";
import ChevronUpIcon from "@/components/ui/icons/chevron-up";
import { useI18n } from "@/context/I18nProvider";

const CommonProblem: React.FC = () => {
  const { t } = useI18n();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = useMemo(
    () => [
      {
        question: t("help.commonProblem.accountInformation"),
        answer: [
          `${t("help.commonProblem.accountInformationQ1")}\n              ${t("help.commonProblem.accountInformationA1")}`,
          `${t("help.commonProblem.accountInformationQ2")}\n              ${t("help.commonProblem.accountInformationA2")}`,
          `${t("help.commonProblem.accountInformationQ3")}\n              ${t("help.commonProblem.accountInformationA3")}`,
        ],
      },
      {
        question: t("help.commonProblem.myWallet"),
        answer: [t("help.commonProblem.myWalletQ1")],
      },
      {
        question: t("help.commonProblem.howToDeposit"),
        answer: [t("help.commonProblem.howToDepositA")],
      },
      {
        question: t("help.commonProblem.howToWithdraw"),
        answer: [t("help.commonProblem.howToWithdrawA")],
      },
      {
        question: t("help.commonProblem.depositWithdrawTime"),
        answer: [t("help.commonProblem.depositWithdrawTimeA")],
      },
      {
        question: t("help.commonProblem.transactionConfirmTime"),
        answer: [t("help.commonProblem.transactionConfirmTimeA")],
      },
      {
        question: t("help.commonProblem.gameFairJust"),
        answer: [t("help.commonProblem.gameFairJustA")],
      },
      {
        question: t("help.commonProblem.gameHangIssue"),
        answer: [t("help.commonProblem.gameHangIssueA")],
      },
    ],
    [t]
  );

  const updateFaq = (index: number) => {
    if (activeFaq === index) {
      setActiveFaq(null);
      return;
    }
    setActiveFaq(index);
  };

  return (
    <div className=" lg:w-full ">
      <div className="flex flex-col gap-px rounded-[12px] overflow-hidden ">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="flex flex-col  gap-px cursor-pointer"
            onClick={() => updateFaq(index)}
          >
            <div className="text-[14px] font-bold bg-ebony-clay h-12 flex px-4 items-center justify-between text-gallery">
              <span className="w-[90%]">{faq.question}</span>
              {activeFaq === index ? (
                <ChevronDownIcon className="!w-6 !h-6" />
              ) : (
                <ChevronUpIcon className="!w-6 !h-6" />
              )}
            </div>
            {activeFaq === index && (
              <>
                <div className="bg-mirage-8a gap-2 flex flex-col text-casper font-normal p-4 rounded-[12px] text-[14px] word-break">
                  {faq.answer.map((answer, index) => (
                    <div key={index} className="whitespace-pre-line">
                      {answer}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommonProblem;
