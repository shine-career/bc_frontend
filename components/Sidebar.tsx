"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useSidebar } from "../context/SidebarProvider";
import { useLanguage } from "../context/LanguageProvider";
import { useT } from "../context/I18nProvider";
import { useGame } from "../context/GameProvider";
import { useMobileDetectionWithCallback } from "../hooks/useMobileDetection";
import { LanguageSelector } from "./ui/Internationalization";
import SidebarTopSection from "./SidebarTopSection";
import SidebarSections from "./SidebarSections";
import SidebarBottomSection from "./SidebarBottomSection";
import SidebarLanguageSection from "./SidebarLanguageSection";
import { createSidebarData } from "../lib/sidebar-data-i18n";
import HeadphoneMicIcon from "./ui/icons/headphone-mic";
import ModalContainer from "./modals/ModalContainer";
import ArrowUpRightStrokeIcon from "./ui/icons/arrow-up-right-stroke";
import TelegramIcon from "./ui/icons/TelegramIcon";
import Overlay from "./overlays/Overlay";
import Link from "next/link";

const useOnlineService = () => {
  const [serviceModal, setServiceModal] = useState(false);
  const toggleServiceModal = () => {
    setServiceModal(!serviceModal);
  };
  return { serviceModal, toggleServiceModal };
};

const Sidebar: React.FC = () => {
  const {
    isCollapsed,
    toggleSidebar,
    openHashHover,
    scheduleCloseHashHover,
    cancelCloseHashHover,
    setHashHoverTop,
  } = useSidebar();
  const t = useT();
  const { categories } = useGame();

  // 移除 useHoverTimeout，改用 SidebarProvider 的统一管理
  const { serviceModal, toggleServiceModal } = useOnlineService();

  // 使用统一的移动端检测，带回调处理窗口大小变化
  const prevIsMobileRef = useRef<boolean | null>(null);
  const isInitializedRef = useRef(false);
  const isMobile = useMobileDetectionWithCallback((nowMobile) => {
    // 跳过初始化时的回调（避免误操作）
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      prevIsMobileRef.current = nowMobile;
      return;
    }

    // 只在从移动端变为桌面端时关闭菜单（避免遮罩层残留）
    // 注意：不要从桌面端变为移动端时强制打开菜单，让用户自己控制
    if (
      prevIsMobileRef.current !== null &&
      prevIsMobileRef.current &&
      !nowMobile &&
      !isCollapsed
    ) {
      toggleSidebar();
    }
    prevIsMobileRef.current = nowMobile;
  });

  // Get i18n sidebar data with dynamic categories
  const sidebarData = useMemo(
    () => createSidebarData(t, categories),
    [t, categories]
  );

  // Create service items with onClick handler
  const serviceItemsWithHandler = useMemo(
    () =>
      sidebarData.serviceItems.map((item) =>
        item.id === "online-service"
          ? { ...item, onClick: toggleServiceModal }
          : item
      ),
    [sidebarData.serviceItems, toggleServiceModal]
  );
  const handleHashHoverLeave = () => {
    // 延迟关闭，给用户时间移入面板
    scheduleCloseHashHover();
  };

  const services = useMemo(
    () => [
      {
        icon: (
          <HeadphoneMicIcon color="var(--yellow-orange)" className="w-4 h-4" />
        ),
        title: t("help.onlineService"),
        desc: t("help.serviceDescription"),
        color: "var(--yellow-orange)",
      },
      {
        icon: <TelegramIcon color="var(--dodger-blue)" className="w-4 h-4" />,
        title: "Telegram",
        desc: t("help.telegramDescription"),
        color: "var(--dodger-blue)",
      },
    ],
    [t]
  );

  const handleHashHoverEnter = () => {
    // 取消任何待关闭的操作，确保面板保持打开
    cancelCloseHashHover();
  };
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const { currentLanguage, setCurrentLanguage } = useLanguage();

  const currentLanguageDisplay = useMemo(
    () =>
      sidebarData.languageData[
        currentLanguage.code as keyof typeof sidebarData.languageData
      ] || sidebarData.languageData.zh,
    [sidebarData.languageData, currentLanguage.code]
  );

  return (
    <>
      <aside
        ref={sidebarRef}
        className={`sidebar bg-[var(--mirage)]/54 backdrop-blur-[2rem] fixed lg:block transition-all duration-300 z-40 overflow-y-auto overflow-x-visible ${
          isMobile
            ? "h-[calc(100dvh-92px-4rem)]"
            : "h-[calc(100dvh-9.9375rem)] lg:top-[3.5rem] top-[6.25rem] lg:h-[calc(100dvh-3.5rem)]"
        } ${isCollapsed ? "close " : "open"}`}
        style={{
          borderRight: "1px solid var(--white-4)",
          backdropFilter: "blur(2rem)",
          background: "var(--mirage-54)",
          overscrollBehavior: "contain",
          WebkitOverflowScrolling: "touch",
          ...(isMobile
            ? {
                left: 0,
                top: 92,
                bottom: "calc(4rem + env(safe-area-inset-bottom, 0px))",
                marginLeft: 0,
                marginTop: 0,
                marginBottom: 0,
                paddingLeft: 0,
                paddingTop: 0,
                paddingBottom: 0,
              }
            : {}),
        }}
        onWheel={(e) => {
          // Prevent scroll events from bubbling up to the parent
          e.stopPropagation();
        }}
        onTouchMove={(e) => {
          // Prevent touch scroll events from bubbling up to the parent
          e.stopPropagation();
        }}
      >
        <div className="flex flex-col h-full">
          {/* Top Section - Casino/Sport buttons */}
          <SidebarTopSection
            isCollapsed={isCollapsed}
            topButtons={sidebarData.topButtons}
          />

          {/* Main Content Sections */}
          <div
            className={`p-4 pt-0 ${isCollapsed ? "px-0" : ""} space-y-1 flex-1`}
          >
            <div className=" ">
              <SidebarSections
                isCollapsed={isCollapsed}
                sidebarSections={sidebarData.sidebarSections}
                serviceItemsWithHandler={serviceItemsWithHandler}
                onHashHover={(e) => {
                  const rect = (
                    e.currentTarget as HTMLDivElement
                  ).getBoundingClientRect();
                  setHashHoverTop(rect.top);
                  handleHashHoverEnter();
                  openHashHover();
                }}
                onHashHoverLeave={handleHashHoverLeave}
              />
            </div>

            {/* Language Selection - Mobile */}
            <SidebarLanguageSection
              isCollapsed={isCollapsed}
              currentLanguage={currentLanguage}
              onLanguageClick={() => setIsLanguageModalOpen(true)}
            />
          </div>

          {/* Bottom Section - Payment Methods */}
          <SidebarBottomSection
            isCollapsed={isCollapsed}
            currentLanguage={currentLanguage}
            onLanguageClick={() => setIsLanguageModalOpen(true)}
            paymentMethods={sidebarData.paymentMethods}
            appDownloads={sidebarData.appDownloads}
            languageData={sidebarData.languageData}
          />
        </div>
      </aside>
      {/* Only show overlay on mobile when sidebar is open */}
      {isMobile && (
        <Overlay
          isOpen={!isCollapsed}
          onClose={toggleSidebar}
          className="lg:hidden fixed inset-0 z-[9]"
          backdropClassName="fixed inset-0 w-full h-full bg-[var(--mirage-73)] backdrop-blur-[0.1875rem]"
          contentClassName=""
          zIndex={9}
          closeOnBackdropClick={true}
          closeOnEscape={true}
          preventScroll={true}
        >
          {null}
        </Overlay>
      )}

      {/* Language Selection Modal */}
      <LanguageSelector
        open={isLanguageModalOpen}
        onOpenChange={setIsLanguageModalOpen}
        onLanguageChange={(langCode) =>
          setCurrentLanguage({
            code: langCode,
            name:
              sidebarData.languageData[
                langCode as keyof typeof sidebarData.languageData
              ]?.name || t("languages.chinese"),
          })
        }
        initialLanguage={currentLanguage.code}
      />

      <ModalContainer
        isOpen={serviceModal}
        width="95vw"
        onClose={toggleServiceModal}
        title={t("help.onlineService")}
        className="!w-[46.25rem]"
      >
        <div className="h-[14.875rem] w-[calc(100%+1.875rem)] overflow-hidden -mt-[0.9375rem] -ml-[0.9375rem] relative">
          <img
            src="/images/block-coin.png"
            alt="blockcoin"
            className="object-cover absolute grayscale z-[1] w-full h-full"
          />
          <div className="bg-[linear-gradient(#2283F6,#2283F600)] w-full h-full absolute top-0 left-0 z-[2]"></div>
          <img
            src="/images/calf/mascot14.png"
            className="absolute z-[3] w-[18.75rem] top-[20%] -right-[3.125rem] lg:right-[1.875rem]"
            alt="mascot"
          />
          <div className="relative z-[3] flex flex-col items-start justify-center pl-[1.875rem] lg:pl-[3.75rem] h-full gap-1">
            <img src="/images/logo.svg" className="h-9" alt="" />
            <span className="font-bold text-dodger-blue text-[1rem]">
              {t("help.onlineService")}
            </span>
            <span className="font-medium text-yellow-orange text-[0.875rem]">
              {t("help.hours24")}
            </span>
            <span className="font-medium text-white text-[0.875rem]">
              {t("help.dedicatedService")}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white-4 rounded-[0.75rem] p-4 flex flex-col gap-2"
            >
              <div className="flex justify-between items-center">
                <div className="font-bold text-white text-[0.875rem] flex gap-2">
                  <div
                    className="rounded-[0.5rem]  w-6 h-6 border flex justify-center items-center"
                    style={{ borderColor: service.color }}
                  >
                    {service.icon}
                  </div>
                  {service.title}
                </div>
                <ArrowUpRightStrokeIcon
                  className="w-6 h-6"
                  color="var(--casper)"
                />
              </div>
              <div className="text-casper text-[0.875rem]">{service.desc}</div>
            </div>
          ))}
        </div>
      </ModalContainer>
    </>
  );
};

export default Sidebar;
