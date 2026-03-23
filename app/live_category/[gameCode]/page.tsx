"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGame } from "@/context/GameProvider";
import { mapGameToCard } from "@/lib/game-mapper";
import CasinoCard from "@/components/ui/cards/CasinoCard";
import { useI18n } from "@/context/I18nProvider";
import PageContainer from "@/components/PageContainer";

export default function LiveCategoryGamePage() {
  const params = useParams<{ gameCode: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const { fetchGamesByCategory, getGamesForCategory } = useGame();
  const [initialized, setInitialized] = useState(false);

  const categoryName = "LIVE_CASINO";

  useEffect(() => {
    const init = async () => {
      await fetchGamesByCategory(categoryName);
      setInitialized(true);
    };
    init();
  }, [fetchGamesByCategory]);

  const { game, cardProps } = useMemo(() => {
    const games = getGamesForCategory(categoryName);
    const found = games.find((g) => g.gameCode === params.gameCode);
    return {
      game: found,
      cardProps: found ? mapGameToCard(found) : null,
    };
  }, [categoryName, getGamesForCategory, params.gameCode]);

  if (!initialized) {
    return (
      <div className="px-4 py-8 text-center text-sm text-[#A7B5CA]">
        {t("app.loading") || "Loading game..."}
      </div>
    );
  }

  if (!game || !cardProps) {
    return (
      <div className="px-4 py-8 text-center text-sm text-[#A7B5CA]">
        {t("games.notFound") || "Game not found."}{" "}
        <button
          className="text-[#2283F6] underline ml-1"
          onClick={() => router.push("/live_category")}
        >
          {t("app.back") || "Back to Live Casino"}
        </button>
      </div>
    );
  }

  return (
    <PageContainer variant="wide" padding="md">
      <button
        className="mb-4 text-sm text-[#A7B5CA] hover:text-white transition-colors"
        onClick={() => router.push("/live_category")}
      >
        ← {t("app.back") || "Back to Live Casino"}
      </button>

      <h1 className="text-2xl font-bold text-white mb-4">{game.gameName}</h1>
      <p className="text-sm text-[#A7B5CA] mb-6">
        {t("games.code") || "Game code"}: {game.gameCode}
      </p>

      <div className="max-w-sm">
        <CasinoCard {...cardProps} />
      </div>
    </PageContainer>
  );
}
