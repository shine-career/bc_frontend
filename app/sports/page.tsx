"use client";

import ViewAllCategoryPage from "@/components/view-all/ViewAllCategoryPage";

export default function SportsPage() {
  return (
    <ViewAllCategoryPage
      tab="sport"
      titleKey="games.sports"
      titleFallback="Sports"
      icon="/icons/Sports1.svg"
    />
  );
}
