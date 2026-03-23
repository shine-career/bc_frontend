import {
  SidebarItem,
  SidebarSection,
  TopButton,
  PaymentMethod,
  AppDownload,
} from "@/constants/sidebar";
import { GameCategory } from "@/context/GameProvider";
import { getCategoryIcon, getCategoryI18nKey } from "./category-icons";

// Function to generate sidebar data with i18n translations
export const createSidebarData = (
  t: (key: string) => string,
  categories?: GameCategory[]
) => {
  // Top section buttons (Casino/Sport)
  const topButtons: TopButton[] = [
    {
      icon: "/icons/spade.svg",
      label: t("games.casino"),
      active: true,
    },
    {
      icon: "/icons/football.svg",
      label: t("games.sports"),
      active: false,
    },
  ];

  // Navigation items
  const navigationItems: SidebarItem[] = [
    {
      id: "search",
      icon: "/icons/search.svg",
      label: t("app.search"),
    },
    {
      id: "favorites",
      icon: "/icons/heart.svg",
      label: t("games.favorites"),
      href: "/favorites",
    },
    {
      id: "recent",
      icon: "/icons/history.svg",
      label: t("games.recent"),
      href: "/recent",
    },
  ];

  // Game categories - Hash Games is static, others come from database
  const hashGamesItem: SidebarItem = {
    id: "hash-games",
    icon: "/icons/bitcoin.svg",
    label: t("games.hashgames"),
    href: "/?tab=hash",
    hasHover: true,
  };

  // Map database categories to sidebar items
  const dynamicCategories: SidebarItem[] =
    categories && categories.length > 0
      ? categories.map((category) => {
          // Convert category name to a URL-friendly ID
          const categoryId = category.name.toLowerCase().replace(/\s+/g, "-");
          // Map category name to tab parameter (for backward compatibility)
          // For categories not in the map, use the categoryId as the tab
          const tabMap: Record<string, string> = {
            SLOT: "slots",
            Slots: "slots",
            LIVE_CASINO: "casino",
            "Live Casino": "casino",
            FUTURES: "futures",
            Futures: "futures",
            CRYPTO: "crypto",
            Crypto: "crypto",
            "Crypto Games": "crypto",
            SPORT: "sport",
            Sport: "sport",
            Sports: "sport",
            TABLE: "table",
            Table: "table",
            "Table Games": "table",
            // Add mappings for other categories if needed
            FISHING: "fishing",
            Fishing: "fishing",
            POKER: "poker",
            Poker: "poker",
            OTHER: "other",
            Other: "other",
          };
          // Use mapped tab if available, otherwise use categoryId
          const tab = tabMap[category.name] || categoryId;

          // Always include category parameter in URL for reliable backend communication
          // This ensures the exact category name from database is sent to backend
          // Format: /?tab=fishing&category=FISHING
          const href = `/?tab=${tab}`;

          const i18nKey = getCategoryI18nKey(category.name);
          return {
            id: categoryId,
            icon: getCategoryIcon(category.name),
            label: i18nKey ? t(i18nKey) : category.name,
            href: href,
            categoryName: category.name,
          } as SidebarItem & { categoryName?: string };
        })
      : [];

  // Combine Hash Games (static) with dynamic categories
  const gameCategories: SidebarItem[] = [hashGamesItem, ...dynamicCategories];

  // Membership and information items
  const membershipItems: SidebarItem[] = [
    {
      id: "alliance-plan",
      icon: "/icons/thumbsup.svg",
      label: t("navigation.alliance"),
      href: "/alliance",
    },
    {
      id: "vip-club",
      icon: "/icons/king1.svg",
      label: t("navigation.vip"),
      href: "/vip-club",
      badge: {
        text: "VIP",
        color: "text-yellow-orange",
      },
    },
    {
      id: "game-providers",
      href: "/game-provider",
      icon: "/icons/game.svg",
      label: t("games.providers"),
    },
    {
      id: "promotions",
      icon: "/icons/gift.svg",
      label: t("navigation.promotions"),
      href: "/promotions",
    },
  ];

  // Tutorial items
  const tutorialItems: SidebarItem[] = [
    {
      id: "beginner-tutorial",
      icon: "/icons/tutorial.svg",
      label: t("help.tutorial"),
      href: "/beginner-tutorial",
    },
  ];

  // Service items - onClick will be set dynamically
  const serviceItems: SidebarItem[] = [
    {
      id: "online-service",
      icon: "/icons/headset.svg",
      label: t("help.onlineService"),
    },
  ];

  // Collapsed-only items (shown only when sidebar is collapsed)
  const collapsedOnlyItems: SidebarItem[] = [
    {
      id: "download",
      icon: "/icons/archive-arrow-down.svg",
      label: t("app.download"),
      isCollapsedOnly: true,
    },
    {
      id: "wallet",
      icon: "/icons/wallet.svg",
      label: t("navigation.wallet"),
      href: "/wallet",
      isCollapsedOnly: true,
    },
  ];

  // Payment methods
  const paymentMethods: PaymentMethod[] = [
    {
      icon: "/icons/gpay.svg",
      alt: "Google Pay",
    },
    {
      icon: "/icons/apay.svg",
      alt: "Apple Pay",
    },
    {
      icon: "/icons/pay.svg",
      alt: "PayPal",
    },
    {
      icon: "/icons/visa.svg",
      alt: "Visa",
    },
  ];

  // App download options
  const appDownloads: AppDownload[] = [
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

  // Language data
  const languageData = {
    zh: { name: t("languages.chinese"), flag: "/icons/flag-icon/cn.svg" },
    en: { name: t("languages.english"), flag: "/icons/flag-icon/uk.svg" },
  };

  // Complete sidebar sections structure
  const sidebarSections: SidebarSection[] = [
    {
      id: "navigation",
      items: navigationItems,
      showDivider: true,
      className: "space-y-1 py-[16px]",
    },
    {
      id: "game-categories",
      items: gameCategories,
      showDivider: true,
      className: "py-[16px] space-y-1 flex-1",
      hideOnMobile: true,
    },
    {
      id: "membership",
      items: membershipItems,
      showDivider: true,
      className: "py-[16px]",
    },
    {
      id: "tutorials",
      items: tutorialItems,
      showDivider: true,
      className: "py-[16px]",
    },
    {
      id: "services",
      items: serviceItems,
      showDivider: true,
      className: "py-[16px]",
    },
    {
      id: "collapsed-only",
      items: collapsedOnlyItems,
      showDivider: false,
      className: "py-[16px]",
    },
  ];

  return {
    topButtons,
    navigationItems,
    gameCategories,
    membershipItems,
    tutorialItems,
    serviceItems,
    collapsedOnlyItems,
    paymentMethods,
    appDownloads,
    languageData,
    sidebarSections,
  };
};
