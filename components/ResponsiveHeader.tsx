"use client";

import React, { useEffect, useState, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMobileDetection } from "@/hooks";
import Header from "./Header";
import { MobileHeader } from "./MobileHeader";
import { useI18n } from "@/context/I18nProvider";
import { VIEW_ALL_PAGES } from "@/constants/homepage";

interface ResponsiveHeaderProps {
  onHeaderTypeChange?: (isMobile: boolean) => void;
}

// Component that uses useSearchParams - needs to be wrapped in Suspense
const ResponsiveHeaderContent: React.FC<ResponsiveHeaderProps> = ({
  onHeaderTypeChange,
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useI18n();
  const [isClient, setIsClient] = useState(false);
  const isMobile = useMobileDetection();

  // Check if current page should use mobile header
  const shouldUseMobileHeader = () => {
    // Don't use mobile header on lobbypage (/) and hashgame pages (/hashgames/*)
    if (pathname === "/") {
      return false;
    }
    // Only use mobile header after client-side hydration
    return isClient && isMobile;
  };

  // Check if back button should be shown
  const shouldShowBackButton = () => {
    // Don't show back button on View All pages
    return !VIEW_ALL_PAGES.includes(
      pathname as (typeof VIEW_ALL_PAGES)[number]
    );
  };

  // Handle client-side detection
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Handle back navigation for mobile header
  const handleBackClick = () => {
    router.back();
  };

  // Handle support click for mobile header
  const handleSupportClick = () => {
    // You can implement support functionality here
  };

  // Get title based on current path
  const getPageTitle = () => {
    if (pathname.startsWith("/alliance")) {
      if (searchParams.get("tab") === "invite") {
        return t("alliance.inviteFriends");
      }
      if (searchParams.get("tab") === "management") {
        return t("alliance.management");
      }
      if (searchParams.get("tab") === "performance") {
        return t("alliance.performance");
      }
      if (searchParams.get("tab") === "report") {
        return t("alliance.report");
      }
      if (searchParams.get("tab") === "introduction") {
        return t("alliance.introduction");
      }
      return t("alliance.inviteFriends");
    }
    if (pathname.startsWith("/profile")) {
      return t("navigation.profile");
    }
    if (pathname.startsWith("/settings")) {
      return t("settings.title");
    }
    if (pathname.startsWith("/support")) {
      return t("help.support");
    }
    if (pathname.startsWith("/legal")) {
      return t("help.support");
    }
    if (pathname.startsWith("/terms")) {
      return t("auth.terms");
    }
    if (pathname.startsWith("/privacy")) {
      return t("auth.privacy");
    }
    if (pathname.startsWith("/about")) {
      return t("aboutUs.aboutUs");
    }
    if (pathname.startsWith("/contact")) {
      return t("help.contact");
    }
    if (pathname.startsWith("/promotions")) {
      return t("promotions.title");
    }
    // Default fallback title
    return t("help.support");
  };

  useEffect(() => {
    if (onHeaderTypeChange) {
      onHeaderTypeChange(shouldUseMobileHeader());
    }
  }, [pathname, isMobile, isClient, onHeaderTypeChange]);

  // During hydration, always render Header to prevent mismatch
  if (!isClient) {
    return <Header />;
  }

  if (shouldUseMobileHeader()) {
    return (
      <MobileHeader
        title={getPageTitle()}
        onBackClick={handleBackClick}
        onSupportClick={handleSupportClick}
        isHeadSet={pathname.startsWith("/promotions") ? false : true}
        showBackButton={shouldShowBackButton()}
      />
    );
  }

  return <Header />;
};

// Wrapper component with Suspense boundary
const ResponsiveHeader: React.FC<ResponsiveHeaderProps> = (props) => {
  return (
    <Suspense fallback={<div>Loading header...</div>}>
      <ResponsiveHeaderContent {...props} />
    </Suspense>
  );
};

export default ResponsiveHeader;
