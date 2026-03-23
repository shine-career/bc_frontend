"use client";

import ViewAllCategoryPage from "@/components/view-all/ViewAllCategoryPage";

export default function CryptoGamesPage() {
  return (
    <ViewAllCategoryPage
      tab="crypto"
      titleKey="games.crypto"
      titleFallback="Crypto Games"
      icon="/icons/Cryptogra.svg"
    />
  );
}
