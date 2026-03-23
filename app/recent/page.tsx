"use client";

import React, { useState, useRef } from "react";
import { useClickOutside } from "@/hooks";
import { Search, ChevronDown, Clock } from "lucide-react";
import CasinoCard from "@/components/ui/cards/CasinoCard";
import { useI18n } from "@/context/I18nProvider";
import { createPortal } from "react-dom";
import PageContainer from "@/components/PageContainer";

// Mock game data for recent games
const gameImages = [
  "/images/gameLogo.png",
  "/images/gameLogo.png",
  "/images/gameLogo.png",
];

const recentGames = [
  {
    id: 201,
    title: "GATES OF OLYMPUS",
    provider: "PRAGMATIC PLAY",
    image: gameImages[0],
    badge: "HOT",
    lastPlayed: "2 hours ago",
  },
  {
    id: 202,
    title: "SWEET BONANZA",
    provider: "PRAGMATIC PLAY",
    image: gameImages[1],
    badge: "NEW",
    lastPlayed: "1 day ago",
  },
  {
    id: 203,
    title: "BOOK OF DEAD",
    provider: "PLAY'N GO",
    image: gameImages[2],
    badge: "HOT",
    lastPlayed: "2 days ago",
  },
  {
    id: 204,
    title: "DEAD OR ALIVE 2",
    provider: "NETENT",
    image: gameImages[0],
    badge: "NEW",
    lastPlayed: "3 days ago",
  },
  {
    id: 205,
    title: "BIG BASS BONANZA",
    provider: "PRAGMATIC PLAY",
    image: gameImages[1],
    badge: "HOT",
    lastPlayed: "4 days ago",
  },
  {
    id: 206,
    title: "STARBURST",
    provider: "NETENT",
    image: gameImages[2],
    badge: "HOT",
    lastPlayed: "1 week ago",
  },
  {
    id: 207,
    title: "GONZO'S QUEST",
    provider: "NETENT",
    image: gameImages[0],
    badge: "NEW",
    lastPlayed: "1 week ago",
  },
  {
    id: 208,
    title: "MEGA MONEY WHEEL",
    provider: "EVOLUTION",
    image: gameImages[1],
    badge: "HOT",
    lastPlayed: "2 weeks ago",
  },
];

export default function RecentPage() {
  const { t } = useI18n();
  const gameProviders = [
    { id: "all", label: t("games.allProviders") },
    { id: "pragmatic", label: "Pragmatic Play" },
    { id: "netent", label: "NetEnt" },
    { id: "playngo", label: "Play'n GO" },
    { id: "evolution", label: "Evolution" },
  ];

  const timeFilters = [
    { id: "all", label: t("app.allTime") },
    { id: "today", label: t("app.toDay") },
    { id: "week", label: t("app.thisWeek") },
    { id: "month", label: t("app.thisMonth") },
  ];
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProvider, setSelectedProvider] = useState(gameProviders[0]);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState(timeFilters[0]);
  const [isProviderOpen, setIsProviderOpen] = useState(false);
  const [isTimeFilterOpen, setIsTimeFilterOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const providerRef = useRef<HTMLDivElement>(null);
  const timeFilterRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  const handleProviderClose = () => {
    setIsProviderOpen(false);
    setActiveDropdown(null);
  };

  const handleTimeFilterClose = () => {
    setIsTimeFilterOpen(false);
    setActiveDropdown(null);
  };

  useClickOutside(providerRef, {
    handler: handleProviderClose,
    enabled: isProviderOpen,
  });

  useClickOutside(timeFilterRef, {
    handler: handleTimeFilterClose,
    enabled: isTimeFilterOpen,
  });

  // Filter games based on search term and filters
  const filteredGames = recentGames.filter((game) => {
    const matchesSearch =
      game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      game.provider.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesProvider =
      selectedProvider.id === "all" ||
      game.provider.toLowerCase().includes(selectedProvider.id.toLowerCase());

    // For time filtering, we'll use the lastPlayed field
    // In a real app, you'd filter based on actual timestamps
    const matchesTime = selectedTimeFilter.id === "all" || true; // Simplified for demo

    return matchesSearch && matchesProvider && matchesTime;
  });

  return (
    <PageContainer variant="default" padding="sm">
      {/* Header */}
      <div className="bg-[#111923]/54 backdrop-blur-[2rem] border-b border-gray-700 py-4">
        <div className="mx-auto">
          <h1 className="flex items-center text-2xl font-bold mb-4 gap-2 text-white">
            <Clock className="h-6 w-6 text-blue-400" />
            {t("app.recently")}
          </h1>

          {/* Search and filters */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row items-start gap-3 w-full">
              {/* Search Input */}
              <div className="flex items-center gap-2 flex-1 w-full px-4 py-3 rounded-lg border border-gray-600 bg-transparent">
                <Search className="h-6 w-6 text-white stroke-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t("app.recentlyPlaceholder")}
                  className="flex-1 bg-transparent text-gray-300 text-sm font-medium font-montserrat placeholder:text-gray-400 border-none outline-none min-w-0"
                />
              </div>

              {/* Dropdowns */}
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                {/* Game Provider Dropdown */}
                <div ref={providerRef} className="relative">
                  <div
                    onClick={() => {
                      if (providerRef.current) {
                        const rect =
                          providerRef.current.getBoundingClientRect();
                        setDropdownPosition({
                          top: rect.bottom + window.scrollY + 4,
                          left: rect.left + window.scrollX,
                          width: rect.width,
                        });
                        setActiveDropdown("provider");
                        setIsProviderOpen(!isProviderOpen);
                      }
                    }}
                    className="flex items-center justify-between w-full sm:w-[180px] h-12 px-4 rounded-lg bg-white-8 hover:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span className="text-gray-300 text-sm font-bold font-montserrat hover:text-white transition-colors">
                      {selectedProvider.label}
                    </span>
                    <ChevronDown
                      className={`h-6 w-6 text-white stroke-gray-400 transition-transform ${
                        isProviderOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Time Filter Dropdown */}
                <div ref={timeFilterRef} className="relative">
                  <div
                    onClick={() => {
                      if (timeFilterRef.current) {
                        const rect =
                          timeFilterRef.current.getBoundingClientRect();
                        setDropdownPosition({
                          top: rect.bottom + window.scrollY + 4,
                          left: rect.left + window.scrollX,
                          width: rect.width,
                        });
                        setActiveDropdown("timeFilter");
                        setIsTimeFilterOpen(!isTimeFilterOpen);
                      }
                    }}
                    className="flex items-center justify-between w-full sm:w-[150px] h-12 px-4 rounded-lg bg-white-8 hover:bg-white/12 transition-colors cursor-pointer"
                  >
                    <span className="text-gray-300 text-sm font-bold font-montserrat hover:text-white transition-colors">
                      {selectedTimeFilter.label}
                    </span>
                    <ChevronDown
                      className={`h-6 w-6 text-white stroke-gray-400 transition-transform ${
                        isTimeFilterOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="py-4">
        {/* Results count */}
        <div className="mb-6">
          <p className="text-gray-400">
            {filteredGames.length}{" "}
            {filteredGames.length === 1 ? "game" : "games"} found
          </p>
        </div>

        {/* Games Grid */}
        {filteredGames.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredGames.map((game) => (
              <div key={game.id} className="relative">
                <CasinoCard {...game} />
                {/* Last played indicator */}
                <div className="absolute top-2 right-2 bg-black/70 text-xs px-2 py-1 rounded text-gray-300">
                  {game.lastPlayed}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🕒</div>
            <h3 className="text-xl font-semibold mb-2">No recent games</h3>
            <p className="text-gray-400">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Start playing games to see them here!"}
            </p>
          </div>
        )}
      </div>

      {/* Portal-based Dropdown */}
      {(isProviderOpen || isTimeFilterOpen) &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            className="fixed bg-[rgba(17,25,35,0.95)] border border-white-8 rounded-lg backdrop-blur-[32px] shadow-lg"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              width: dropdownPosition.width,
              zIndex: 99999,
            }}
          >
            {activeDropdown === "provider" &&
              gameProviders.map((provider) => (
                <div
                  key={provider.id}
                  onClick={() => {
                    setSelectedProvider(provider);
                    setIsProviderOpen(false);
                    setActiveDropdown(null);
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-white-8 transition-colors cursor-pointer ${
                    selectedProvider.id === provider.id ? "bg-blue-500/20" : ""
                  }`}
                >
                  <span className="text-gray-300 text-sm font-medium font-montserrat">
                    {provider.label}
                  </span>
                </div>
              ))}
            {activeDropdown === "timeFilter" &&
              timeFilters.map((filter) => (
                <div
                  key={filter.id}
                  onClick={() => {
                    setSelectedTimeFilter(filter);
                    setIsTimeFilterOpen(false);
                    setActiveDropdown(null);
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-white-8 transition-colors cursor-pointer ${
                    selectedTimeFilter.id === filter.id ? "bg-blue-500/20" : ""
                  }`}
                >
                  <span className="text-gray-300 text-sm font-medium font-montserrat">
                    {filter.label}
                  </span>
                </div>
              ))}
          </div>,
          document.body
        )}
    </PageContainer>
  );
}
