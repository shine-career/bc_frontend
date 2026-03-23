import React, { memo, useMemo } from "react";
import Link from "next/link";

type GameGridProps = {
  data: unknown[];
  renderCard: (item: unknown, index: number) => React.ReactNode;
  viewAllLink: string;
  viewAllLabel: string;
  maxCards?: number;
};

const GameGrid = memo<GameGridProps>(
  ({ data, renderCard, viewAllLink, viewAllLabel, maxCards }) => {
    const mobileMaxCards = 18;
    const desktopMaxCards = 24;

    const maxDisplayCards = maxCards || desktopMaxCards;
    const displayData = useMemo(
      () => data.slice(0, maxDisplayCards),
      [data, maxDisplayCards]
    );

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 md:hidden gap-3">
          {displayData
            .slice(0, mobileMaxCards)
            .map((item, index) => renderCard(item, index))}
        </div>

        <div className="hidden md:grid grid-cols-6 gap-3 xl:grid-cols-8">
          {displayData.map((item, index) => renderCard(item, index))}
        </div>

        {data.length > mobileMaxCards && (
          <div className="flex justify-center">
            <Link
              href={viewAllLink}
              className="h-9 bg-ebony-clay w-[157px] gap-2 text-casper font-montserrat text-[14px] flex items-center justify-center font-bold rounded-[8px] hover:bg-ebony-clay/80 transition-colors"
            >
              {viewAllLabel}
            </Link>
          </div>
        )}
      </div>
    );
  }
);

GameGrid.displayName = "GameGrid";

export default GameGrid;
