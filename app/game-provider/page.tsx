"use client";

import Link from "next/link";
import ChevronDownIcon from "@/components/ui/icons/chevron-down";
import { SearchInput } from "@/components/ui/input";
import Image from "next/image";
import PageContainer from "@/components/PageContainer";
const gameProviders = [
  {
    id: 1,
    image: "/images/brand/manufacturer.svg",
    alt: "GFG Gaming",
  },
  {
    id: 2,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 3,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 4,
    image: "/images/brand/manufacturer.svg",
    alt: "JILI",
  },
  {
    id: 5,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 6,
    image: "/images/brand/manufacturer.svg",
    alt: "CQ9",
  },
  {
    id: 7,
    image: "/images/brand/manufacturer.svg",
    alt: "Funky Games",
  },
  {
    id: 8,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 9,
    image: "/images/brand/manufacturer.svg",
    alt: "JDB",
  },
  {
    id: 10,
    image: "/images/brand/manufacturer.svg",
    alt: "PlaynGO",
  },
  {
    id: 11,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 12,
    image: "/images/brand/manufacturer.svg",
    alt: "Royal",
  },
  {
    id: 13,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
  {
    id: 14,
    image: "/images/brand/manufacturer.svg",
    alt: "OnlyPlay",
  },
  {
    id: 15,
    image: "/images/brand/manufacturer.svg",
    alt: "BFAU",
  },
  {
    id: 16,
    image: "/images/brand/manufacturer.svg",
    alt: "Blue",
  },
  {
    id: 17,
    image: "/images/brand/manufacturer.svg",
    alt: "Booming",
  },
  {
    id: 18,
    image: "/images/brand/manufacturer.svg",
    alt: "Provider",
  },
];

const GameProviderPage = () => {
  return (
    <PageContainer
      variant="narrow"
      padding="sm"
      className="flex flex-col gap-8 pt-[26px] md:pt-4 mb-16"
    >
      {/* <h2 className="text-white text-[18px] font-bold hidden lg:block">
        <span>Game Providers</span>
      </h2> */}
      {/* Content */}
      {/* Search Field */}
      <SearchInput placeholder="Manufacturer search" />

      {/* Game Providers Grid */}
      <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 ">
        {gameProviders.map((provider) => (
          <Link
            href={`/game-provider/${provider.alt}`}
            key={provider.id}
            className="flex flex-col items-center overflow-hidden justify-center bg-white-4 rounded-xl aspect-[3/2] hover:bg-white-4/60 transition-colors cursor-pointer"
          >
            <div className="h-[60%] rounded-lg lg:rounded-t-lg overflow-hidden md:p-2">
              <Image
                src={provider.image}
                alt={provider.alt}
                width={69}
                height={45}
                className="object-contain rounded-lg lg:rounded-t-lg"
                loading="lazy"
              />
            </div>
            <div className="h-[40%] w-full hidden lg:flex text-white bg-white-14 font-bold text-[14px] justify-center items-center">
              {provider.alt}
            </div>
          </Link>
        ))}
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col gap-2.5">
        {/* Show More Button */}
        <div className="flex justify-center">
          <div className="cursor-pointer h-9 bg-ebony-clay w-[157px] gap-2 text-casper font-montserrat text-[14px] flex items-center justify-center font-bold rounded-[8px] hover:bg-ebony-clay/80 transition-colors">
            Show 4 more
            <ChevronDownIcon className=" text-casper" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-[158px] mx-auto">
          <div className="h-1.5 bg-oxford-blue rounded-lg overflow-hidden">
            <div className="h-full w-[73%] bg-dodger-blue rounded-lg"></div>
          </div>
        </div>

        {/* Progress Text */}
        <div className="flex justify-center items-center">
          <span className="text-polo-blue font-montserrat text-[10px] font-normal">
            Show 18 of 22 games
          </span>
        </div>
      </div>
    </PageContainer>
  );
};

export default GameProviderPage;
