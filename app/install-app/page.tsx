"use client";

import { useState, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { FlatButton, TDButton } from "@/components/ui";
import { FAQ } from "@/features/alliance/components";
import ModalContainer from "@/components/modals/ModalContainer";
import AppleIcon from "@/components/ui/icons/Apple";
import AndroidIcon from "@/components/ui/icons/Android";
import PageContainer from "@/components/PageContainer";
import { useI18n } from "@/context/I18nProvider";

const appDownloads = [
  {
    icon: "/icons/apple.svg",
    alt: "Apple",
    platform: "iOS",
  },
  {
    icon: "/icons/windows.svg",
    alt: "Windows",
    platform: "Windows",
  },
  {
    icon: "/icons/android.svg",
    alt: "Android",
    platform: "Android",
  },
];

const InstallAppPage = () => {
  const { t } = useI18n();
  const [modal, setModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState("apple");

  const toggleModal = () => setModal(!modal);
  const handleInstall = useCallback(() => setModal(true), []);

  const installApps = useMemo(
    () => [
      {
        icon: "/images/rocket1.svg",
        title: t("installApp.lightningSpeed"),
        desc: t("installApp.lightningSpeedDesc"),
      },
      {
        icon: "/images/rocket2.svg",
        title: t("installApp.firstToKnow"),
        desc: t("installApp.firstToKnowDesc"),
      },
      {
        icon: "/images/rocket3.svg",
        title: t("installApp.quickAccess"),
        desc: t("installApp.quickAccessDesc"),
      },
    ],
    [t]
  );

  const faqs = useMemo(
    () => ({
      1: [
        { question: t("installApp.faq1Q1"), answer: t("installApp.faq1A1") },
        { question: t("installApp.faq1Q2"), answer: t("installApp.faq1A2") },
        { question: t("installApp.faq1Q3"), answer: t("installApp.faq1A3") },
        { question: t("installApp.faq1Q4"), answer: t("installApp.faq1A4") },
      ],
      2: [
        { question: t("installApp.faq2Q1"), answer: t("installApp.faq2A1") },
        { question: t("installApp.faq2Q2"), answer: t("installApp.faq2A2") },
        { question: t("installApp.faq2Q3"), answer: t("installApp.faq2A3") },
        { question: t("installApp.faq2Q4"), answer: t("installApp.faq2A4") },
      ],
    }),
    [t]
  );

  const tabs = useMemo(
    () => [
      { id: "apple" as const, icon: <AppleIcon />, titleKey: "installApp.ios" },
      {
        id: "android" as const,
        icon: <AndroidIcon />,
        titleKey: "installApp.android",
      },
    ],
    []
  );

  return (
    <div className="overflow-hidden lg:mb-64">
      <div
        className={cn(
          "h-[426px] justify-end items-center lg:justify-start lg:items-start w-full relative bg-[radial-gradient(at_top_right,#2283F6,#111923)] p-12 flex flex-col  gap-8"
        )}
      >
        <div className="hidden lg:block">
          <span className="text-casper font-bold text-[18px] text-caper">
            {t("installApp.quickConvenient")}
          </span>
          <h2 className="uppercase font-black text-white">
            {t("installApp.installTitle")}
          </h2>
          <span className="font-medium text-[18px] text-casper">
            {t("installApp.getFastAccess")
              .split("\n")
              .map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
          </span>
        </div>
        <FlatButton
          onClick={handleInstall}
          className="h-[3rem] w-[15rem] hidden lg:flex rounded-[12px] font-bold text-white uppercase bg-[linear-gradient(#0C60FF 40%,#2C9FFA 60%)] text-[1rem] cursor-pointer hover:opacity-90 transition-opacity"
        >
          {t("installApp.howToInstallApp")}
        </FlatButton>
        <div className="lg:flex gap-4 items-center hidden">
          {appDownloads.map((item) => (
            <img
              src={item.icon}
              className="w-6 h-6"
              alt={item.alt}
              key={item.platform}
            />
          ))}
        </div>
        <TDButton
          onClick={handleInstall}
          type="blue"
          className="h-[41px] lg:hidden z-[2] w-[200px] text-white font-bold text-[14px]"
        >
          {t("installApp.howToInstallApp")}
        </TDButton>
        <img
          src="/images/phone.png"
          alt="phone"
          className="absolute bottom-0 w-[375px] right-0"
        />
      </div>
      <PageContainer
        variant="narrow"
        padding="none"
        className="flex flex-col gap-[96px]"
      >
        <div className="grid lg:grid-cols-3 lg:gap-8 lg:bg-[#00000000] bg-white-4 p-4 pt-[86px] rounded-[12px] gap-[86px] ">
          {installApps.map((app) => (
            <div className="bg-white-4 rounded-[12px] p-8 pt-[73px] relative flex flex-col gap-4 items-center">
              <h2 className="font-bold text-[14px] text-white ">{app.title}</h2>
              <p className="text-[14px] flex justify-center items-center text-casper">
                {app.desc}
              </p>
              <img
                src={app.icon}
                alt="app"
                className="w-[144px] h-[96px] absolute left-1/2 -top-[52px] transform -translate-x-1/2"
              />
            </div>
          ))}
        </div>
        <div>
          <h2 className="font-bold text-white text-[18px] indent-[20px] pb-4">
            {t("installApp.howToDownload")}
          </h2>
          <div className="flex lg:flex-row gap-4 flex-col">
            <FAQ faqs={faqs[1]} title={false} />
            <FAQ faqs={faqs[2]} title={false} />
          </div>
        </div>
      </PageContainer>
      <ModalContainer
        title={t("installApp.howToInstall")}
        className=""
        isOpen={modal}
        onClose={toggleModal}
        position="bottom"
      >
        <div className="p-2 flex flex-col gap-6">
          <div className="grid bg-white-4 rounded-[12px] p-1 grid-cols-2 gap-2">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={cn(
                  "gap-2 h-9 rounded-[8px] text-[14px] flex justify-center items-center text-casper font-bold",
                  selectedTab === tab.id ? "bg-white-13 text-white   " : ""
                )}
              >
                {tab.icon}
                <span>{t(tab.titleKey)}</span>
              </div>
            ))}
          </div>

          {selectedTab === "apple" ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step1SafariTitle")}
                </h2>
                <p className="text-[14px] text-casper">
                  {t("installApp.step1SafariDesc")}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step2ShareTitle")}
                </h2>
                <div className="bg-white-4 rounded-[12px] p-4 flex justify-center">
                  <div className="bg-[#1a1a1a] rounded-[8px] p-3 flex items-center gap-4">
                    {/* Back/Forward arrows */}
                    <div className="flex gap-2">
                      <div className="w-6 h-6 bg-[#333] rounded flex items-center justify-center">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M15 18L9 12L15 6"
                            stroke="#666"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div className="w-6 h-6 bg-[#333] rounded flex items-center justify-center">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M9 18L15 12L9 6"
                            stroke="#666"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Share icon (highlighted) */}
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center ring-2 ring-white ring-opacity-50">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12C9 11.518 8.886 11.062 8.684 10.658M3 12H21M12 3L21 12L12 21"
                          stroke="#000"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    {/* Bookmarks icon */}
                    <div className="w-6 h-6 bg-[#333] rounded flex items-center justify-center">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                          stroke="#666"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M6.5 2H20V22L13.5 17L7 22V2Z"
                          stroke="#666"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step3AddHomeTitle")}
                </h2>
                <div className="bg-white-4 rounded-[12px] p-4 flex justify-center">
                  <div className="bg-[#2a2a2a] rounded-[8px] p-3 flex items-center gap-3 min-w-[200px]">
                    <span className="text-white text-[14px] font-medium">
                      {t("installApp.addToHomeScreen")}
                    </span>
                    <div className="w-6 h-6 bg-white rounded flex items-center justify-center ring-2 ring-white ring-opacity-50">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 5V19M5 12H19"
                          stroke="#000"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1a1a1a] rounded-[12px] p-4">
                <p className="text-[14px] text-casper flex justify-center items-center">
                  {t("installApp.afterAddingNote")}
                </p>
              </div>
            </div>
          ) : selectedTab === "android" ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step1ChromeTitle")}
                </h2>
                <p className="text-[14px] text-casper">
                  {t("installApp.step1ChromeDesc")}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step2MenuTitle")}
                </h2>
                <p className="text-[14px] text-casper">
                  {t("installApp.step2MenuDesc")}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-[16px] font-bold text-white">
                  {t("installApp.step3AddHomeAndroidTitle")}
                </h2>
                <p className="text-[14px] text-casper">
                  {t("installApp.step3AddHomeAndroidDesc")}
                </p>
              </div>

              <div className="bg-[#1a1a1a] rounded-[12px] p-4">
                <p className="text-[14px] text-casper flex justify-center items-center">
                  {t("installApp.afterAddingNote")}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </ModalContainer>
    </div>
  );
};

export default InstallAppPage;
