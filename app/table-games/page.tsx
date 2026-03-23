"use client";

import ViewAllCategoryPage from "@/components/view-all/ViewAllCategoryPage";

export default function TableGamesPage() {
  return (
    <ViewAllCategoryPage
      tab="table"
      titleKey="games.table"
      titleFallback="Table Games"
      icon="/icons/tablegame.svg"
    />
  );
}
