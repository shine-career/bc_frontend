// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const TRUSTWALLET_ENDPOINTS = {
  TRUSTWALLET_NONCE: "/api/v1/users/auth/trustwallet/nonce",
  TRUSTWALLET_VERIFY: "/api/v1/users/auth/trustwallet/verify",
  TRUSTWALLET_PROFILE: "/api/v1/users/profile-trustwallet",
} as const;
