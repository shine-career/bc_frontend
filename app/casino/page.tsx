"use client";

import ViewAllCategoryPage from "@/components/view-all/ViewAllCategoryPage";
import { Game } from "@/context/GameProvider";

const buildLiveCasinoLink = (game: Game) =>
  game.gameCode ? `/live_category/${game.gameCode}` : null;

export default function CasinoPage() {
  return (
    <ViewAllCategoryPage
      tab="casino"
      titleKey="games.live"
      titleFallback="Live Casino"
      icon="/icons/Casino1.svg"
      gameLinkBuilder={buildLiveCasinoLink}
    />
  );
}
