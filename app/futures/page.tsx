"use client";

import ViewAllCategoryPage from "@/components/view-all/ViewAllCategoryPage";

export default function FuturesPage() {
  return (
    <ViewAllCategoryPage
      tab="futures"
      titleKey="games.futures"
      titleFallback="Futures"
      icon="/icons/Futures.svg"
    />
  );
}
