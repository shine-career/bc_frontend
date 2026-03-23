"use client";

import React, { useState, useMemo } from "react";
import ModalContainer from "./modals/ModalContainer";
import CommonProblem from "@/features/helpcenter/components/CommonProblem";
import ResponsibleGambling from "@/features/helpcenter/components/ResponsibleGambling";
import Honestly from "@/features/helpcenter/components/Honestly";
import TermsOfUse from "@/features/helpcenter/components/TermsUse";
import PrivatePolicy from "@/features/helpcenter/components/PrivatePolicy";
import AboutUs from "@/features/helpcenter/components/AboutUs";
import { useI18n } from "@/context/I18nProvider";

export type HelpContentType =
  | "common-problem"
  | "responsible-gambling"
  | "honestly-fairly"
  | "terms-of-service"
  | "privacy-policy"
  | "about-us"
  | null;

interface HelpCenterModalProps {
  openModal: HelpContentType;
  onClose: () => void;
}

const HelpCenterModal: React.FC<HelpCenterModalProps> = ({
  openModal,
  onClose,
}) => {
  const { t } = useI18n();

  // Memoize translated text values
  const translatedTexts = useMemo(
    () => ({
      commonProblem: t("generalInformation.commonProblem"),
      responsibleGambling: t("generalInformation.responsibleGambling"),
      honestlyAndFairly: t("generalInformation.honestlyAndFairly"),
      termsOfService: t("generalInformation.termsOfService"),
      privacyPolicy: t("generalInformation.privacyPolicy"),
      aboutUs: t("aboutUs.aboutUs"),
    }),
    [t]
  );

  const renderModalContent = () => {
    switch (openModal) {
      case "common-problem":
        return <CommonProblem />;
      case "responsible-gambling":
        return <ResponsibleGambling />;
      case "honestly-fairly":
        return <Honestly />;
      case "terms-of-service":
        return <TermsOfUse />;
      case "privacy-policy":
        return <PrivatePolicy />;
      case "about-us":
        return <AboutUs />;
      default:
        return null;
    }
  };

  const getModalTitle = () => {
    switch (openModal) {
      case "common-problem":
        return translatedTexts.commonProblem;
      case "responsible-gambling":
        return translatedTexts.responsibleGambling;
      case "honestly-fairly":
        return translatedTexts.honestlyAndFairly;
      case "terms-of-service":
        return translatedTexts.termsOfService;
      case "privacy-policy":
        return translatedTexts.privacyPolicy;
      case "about-us":
        return translatedTexts.aboutUs;
      default:
        return "";
    }
  };

  return (
    <ModalContainer
      isOpen={openModal !== null}
      onClose={onClose}
      title={getModalTitle()}
      size="lg"
      position="responsive"
      showHeader={true}
      showCloseButton={true}
      contentClassName="p-4"
    >
      {renderModalContent()}
    </ModalContainer>
  );
};

export default HelpCenterModal;
