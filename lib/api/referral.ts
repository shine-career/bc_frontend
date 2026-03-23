// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const REFERRAL_ENDPOINTS = {
  REFERRAL_INFO: "/api/v1/users/referal-info",
} as const;

// ---------------------------------------------------------------------------
// Types only (API 在 authSlice 等处通过 apiRequest 直接调用)
// ---------------------------------------------------------------------------

export interface ReferralUser {
  id: number | string;
  name?: string | null;
  email: string;
  referralCode?: string;
  referralBonuses?: unknown[];
}

export interface ReferralInfoResponse {
  code: number;
  message?: string;
  data?: {
    user: ReferralUser;
    directSubordinates: unknown[];
    directSubordinatesCount: number;
    totalTeamCount: number;
  };
}
