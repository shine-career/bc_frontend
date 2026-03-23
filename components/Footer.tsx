"use client";

import React, { useMemo, memo, useState } from "react";
import Link from "next/link";
import XIcon from "./ui/icons/XIcon";
import InstagramIcon from "./ui/icons/InstagramIcon";
import YouTubeIcon from "./ui/icons/YouTubeIcon";
import DiscordIcon from "./ui/icons/DiscordIcon";
import TikTokIcon from "./ui/icons/TikTokIcon";
import { BlackButton } from "./ui";
import FacebookIcon from "./ui/icons/FacebookIcon";
import TelegramIcon from "./ui/icons/TelegramIcon";
import { useI18n } from "../context/I18nProvider";
import HelpCenterModal, { HelpContentType } from "./HelpCenterModal";

const coins = [
  "USDT",
  "SOL",
  "BNB",
  "LTC",
  "ETC",
  "TRX",
  "BTC",
  "TON",
] as const;

// Static coins list - moved outside component since coins array is constant
const coinsList = coins.map((item, index) => (
  <div key={index} className="flex items-center justify-center">
    <img
      src={"/icons/coin-icon/" + item + ".svg"}
      className="w-8 h-8"
      alt="coin"
    />
  </div>
));

const Footer: React.FC = () => {
  const { t } = useI18n();
  const [openModal, setOpenModal] = useState<HelpContentType>(null);

  // Memoize translated text values
  const translatedTexts = useMemo(
    () => ({
      company: t("licence.company"),
      supportedCurrencies: t("app.supportedCurrencies"),
      generalInformation: t("generalInformation.generalInformation"),
      commonProblem: t("generalInformation.commonProblem"),
      responsibleGambling: t("generalInformation.responsibleGambling"),
      honestlyAndFairly: t("generalInformation.honestlyAndFairly"),
      termsOfService: t("generalInformation.termsOfService"),
      privacyPolicy: t("generalInformation.privacyPolicy"),
      aboutUs: t("aboutUs.aboutUs"),
      onlineService: t("help.onlineService"),
      gamblingLicense: t("app.gamblingLicense"),
      communityEntrance: t("app.communityEntrance"),
      supportLegalSupport: t("help.support"),
    }),
    [t]
  );

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    contentType: HelpContentType
  ) => {
    e.preventDefault();
    setOpenModal(contentType);
  };

  const handleCloseModal = () => {
    setOpenModal(null);
  };

  return (
    <footer className="lg:bg-[#1C2532] w-full text-gray-300 py-8 px-4">
      <div className="max-w-7xl mx-auto ">
        <div className="hidden lg:flex gap-8">
          {/* Left Section - Company Info */}
          <div className="w-[50%] md:col-span-2">
            {/* Logo */}
            <div className="flex items-center mb-4">
              <img src="/images/logo.svg" alt="777 Gaming Logo" />
            </div>

            {/* Company Description */}
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              {translatedTexts.company}
            </p>

            {/* Supported Currencies */}
            <div className="lg:block mb-6 hidden">
              <h4 className="text-white font-medium mb-3">
                {translatedTexts.supportedCurrencies}
              </h4>
              <div className="flex flex-wrap gap-2">{coinsList}</div>
            </div>
          </div>

          {/* Middle Section - General Information */}
          <div className="w-[25%]">
            <h3 className="text-white font-semibold mb-4">
              {translatedTexts.generalInformation}
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  onClick={(e) => handleLinkClick(e, "common-problem")}
                  className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  {translatedTexts.commonProblem}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  onClick={(e) => handleLinkClick(e, "responsible-gambling")}
                  className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  {translatedTexts.responsibleGambling}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  onClick={(e) => handleLinkClick(e, "honestly-fairly")}
                  className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  {translatedTexts.honestlyAndFairly}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  onClick={(e) => handleLinkClick(e, "terms-of-service")}
                  className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  {translatedTexts.termsOfService}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  onClick={(e) => handleLinkClick(e, "privacy-policy")}
                  className="text-gray-400 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  {translatedTexts.privacyPolicy}
                </a>
              </li>
            </ul>
          </div>

          {/* Right Section - About Us */}
          <div className="w-[25%]">
            <h3 className="text-white font-semibold mb-4">
              <span>{translatedTexts.aboutUs}</span>
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  {translatedTexts.onlineService}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Telegram
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Skype
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="w-full lg:hidden block">
          <h4 className="text-white font-medium mb-3">
            <span>{translatedTexts.supportLegalSupport}</span>
          </h4>
          <div className="rounded-[0.5rem] flex gap-1 flex-col overflow-hidden">
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("common-problem")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.commonProblem}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("responsible-gambling")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.responsibleGambling}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("honestly-fairly")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.honestlyAndFairly}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("terms-of-service")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.termsOfService}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("privacy-policy")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.privacyPolicy}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
            <div
              className="flex items-center h-[3rem] justify-between px-4 bg-[#2a3546] cursor-pointer hover:bg-[#2a3546]/80 transition-colors"
              onClick={() => setOpenModal("about-us")}
            >
              <span className="text-[#A7B5CA] text-[0.875rem] font-bold">
                {translatedTexts.aboutUs}
              </span>
              <img src="/icons/arrow-up-right-stroke.svg" alt="arrow" />
            </div>
          </div>
        </div>
        <div className="flex lg:flex-row flex-col-reverse justify-between items-center">
          {/* Partners and Industry Associations */}
          <div className="lg:w-[50%] w-full">
            <h4 className="text-white font-medium my-4">
              {translatedTexts.gamblingLicense}
            </h4>
            <div className="flex gap-3">
              <div>
                <img
                  className="h-8"
                  alt="brand"
                  src="/images/brand/brand.svg"
                />
              </div>
              <div>
                <img src="/images/brand/18.svg" className="h-8" alt="18+" />
              </div>
            </div>
          </div>
          <div className="lg:hidden w-full block ">
            <h4 className="text-white w-full font-medium my-3">
              {translatedTexts.supportedCurrencies}
            </h4>
            <div className="flex justify-between items-center lg:gap-2 ">
              {coinsList}
            </div>
          </div>
          {/* Social Media Links */}
          <div className="lg:w-[50%] w-full">
            <h4 className="text-white font-medium my-3 text-left">
              {translatedTexts.communityEntrance}
            </h4>
            <div className="flex justify-between lg:justify-start lg:gap-4">
              <BlackButton>
                <TelegramIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <FacebookIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <XIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <InstagramIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <YouTubeIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <DiscordIcon className="w-4 h-4" />
              </BlackButton>
              <BlackButton>
                <TikTokIcon className="w-4 h-4" />
              </BlackButton>
            </div>
          </div>
        </div>
        <div className="w-full block lg:hidden md:col-span-2 ">
          {/* Logo */}
          <div className="flex items-center my-4">
            <img src="/images/logo.svg" alt="777 Gaming Logo" />
          </div>

          {/* Company Description */}
          <p className="text-sm text-gray-400 leading-relaxed">
            {translatedTexts.company}
          </p>

          {/* Supported Currencies */}
          <div className="lg:block mb-6 hidden pl-[12px]">
            <h4 className="text-white font-medium mb-3">
              {translatedTexts.supportedCurrencies}
            </h4>
            <div className="flex justify-between">{coinsList}</div>
          </div>
        </div>
      </div>

      {/* Help Center Modal */}
      <HelpCenterModal openModal={openModal} onClose={handleCloseModal} />
    </footer>
  );
};

// Use memo to prevent re-renders when parent re-renders but props haven't changed
export default memo(Footer);
