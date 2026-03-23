import type { ApiResponse } from "@/types/api";
import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const PROMOTIONS_ENDPOINTS = {
  PROMOTIONS: "/api/v1/promotions",
  CLAIM_BONUS: "/api/v1/promotions/claim",
} as const;

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function getPromotions(): Promise<{
  promotions: unknown[];
}> {
  return apiClient.get<{ promotions: unknown[] }>(
    PROMOTIONS_ENDPOINTS.PROMOTIONS
  );
}

export async function claimBonus(bonusId: string): Promise<ApiResponse> {
  return apiClient.request<ApiResponse>(
    `${PROMOTIONS_ENDPOINTS.CLAIM_BONUS}/${bonusId}`,
    { method: "POST" }
  );
}
