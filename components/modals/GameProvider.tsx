"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import ModalContainer from "./ModalContainer";

interface GamingProvider {
  id: string;
  name: string;
  count: number;
  logo: string;
  checked: boolean;
}

const initialProviders: GamingProvider[] = [
  {
    id: "cfg-gaming",
    name: "CFG Gaming",
    count: 297,
    logo: "/images/brand/manufacturer.svg",
    checked: true,
  },
  {
    id: "pg-soft",
    name: "PG Soft",
    count: 129,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "pragmatic-play",
    name: "Pragmatic Play",
    count: 551,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "bgaming",
    name: "BGaming",
    count: 129,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "jill",
    name: "JILL",
    count: 124,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "cq9",
    name: "CQ9",
    count: 297,
    logo: "/images/brand/manufacturer.svg",
    checked: true,
  },
  {
    id: "funky-games",
    name: "Funky_Games",
    count: 551,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "playstar",
    name: "PlayStar",
    count: 124,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "jdb",
    name: "JDB",
    count: 129,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "hacksaw",
    name: "Hacksaw",
    count: 124,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
  {
    id: "playngo",
    name: "PlaynGo",
    count: 551,
    logo: "/images/brand/manufacturer.svg",
    checked: false,
  },
];

interface GamingProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GamingProviderModal({
  isOpen,
  onClose,
}: GamingProviderModalProps) {
  const [providers, setProviders] =
    useState<GamingProvider[]>(initialProviders);

  const toggleProvider = (id: string) => {
    setProviders((prev) =>
      prev.map((provider) =>
        provider.id === id
          ? { ...provider, checked: !provider.checked }
          : provider
      )
    );
  };

  const clearAll = () => {
    setProviders((prev) =>
      prev.map((provider) => ({ ...provider, checked: false }))
    );
  };

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="Choose"
      size="md"
      position="responsive"
      showHeader={true}
      showCloseButton={true}
      contentClassName="p-6 max-h-[60dvh] lg:max-h-none overflow-y-auto"
    >
      <div className="flex flex-col gap-2">
        {providers.map((provider) => (
          <div
            key={provider.id}
            className={`flex h-[50px] items-center gap-2 rounded-xl px-2 pl-2 ${
              provider.checked ? "bg-gaming-white-4" : ""
            }`}
          >
            {/* Checkbox */}
            <div
              onClick={() => toggleProvider(provider.id)}
              className="flex items-center"
            >
              {provider.checked ? (
                <div className="flex h-6 w-6 items-center justify-center rounded border-2 border-[#2283F6] bg-[#2283F6]">
                  <svg width="25" height="24" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 8L7 11L12 5"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              ) : (
                <div className="h-6 w-6 rounded border-2 border-[#55657E]" />
              )}
            </div>

            {/* Provider Info */}
            <div className="flex flex-1 items-center gap-2 pl-3">
              <span
                className="flex-1 text-sm font-bold text-white"
                style={{
                  fontFamily:
                    "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
                }}
              >
                {provider.name}
              </span>

              {/* Count Badge */}
              <div className="flex h-[19px] items-center justify-center rounded bg-gaming-mirage px-2 backdrop-blur-[32px]">
                <span
                  className="text-xs font-bold text-[#A7B5CA]"
                  style={{
                    fontFamily:
                      "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
                  }}
                >
                  {provider.count}
                </span>
              </div>
            </div>

            {/* Logo */}
            <img
              src={provider.logo}
              alt={provider.name}
              className="h-9 w-[54px] object-contain"
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center gap-2 pt-4 border-t border-gaming-white-8">
        <div
          onClick={clearAll}
          className="flex items-center gap-2 rounded-lg px-4 py-2 transition-colors hover:bg-gaming-white-4 cursor-pointer"
        >
          <span
            className="text-sm font-bold text-[#A7B5CA]"
            style={{
              fontFamily:
                "Montserrat, -apple-system, Roboto, Helvetica, sans-serif",
            }}
          >
            Clear All
          </span>
          <Trash2 className="h-6 w-6 text-[#A7B5CA]" />
        </div>
      </div>
    </ModalContainer>
  );
}
