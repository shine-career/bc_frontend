import React from "react";
import { useI18n } from "@/context/I18nProvider";

const ResponsibleGambling: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="md:w-full p-4 rounded-[12px] flex flex-col gap-2 bg-mirage-1-8A">
      <h2 className="text-[14px] font-bold text-gallery">
        {t("help.responsibleGambling.title")}
      </h2>
      <div className="text-casper font-normal text-[14px] word-break whitespace-pre-line">
        {t("help.responsibleGambling.content")}
      </div>
      <div className="text-dodger-blue underline cursor-pointer pt-4 font-normal text-[14px] word-break">
        {t("help.responsibleGambling.link")}
      </div>
    </div>
  );
};

export default ResponsibleGambling;
