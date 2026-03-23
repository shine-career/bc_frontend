// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const METAMASK_ENDPOINTS = {
  METAMASK_NONCE: "/api/v1/users/auth/nonce",
  METAMASK_VERIFY: "/api/v1/users/auth/verify",
  METAMASK_PROFILE: "/api/v1/users/profile-metamask",
} as const;

// ---------------------------------------------------------------------------
// Types only (API 在 lib/metamask.ts 中)
// ---------------------------------------------------------------------------

export interface MetaMaskNonceRequest {
  address: string;
}

export interface MetaMaskNonceResponse {
  code: number;
  message: string;
  data: { nonce: string };
}

export interface MetaMaskVerifyRequest {
  address: string;
  signature: string;
}

export interface MetaMaskVerifyResponse {
  code: number;
  message: string;
  data: {
    token: string;
    user: { address: string; type: string };
  };
}

export interface MetaMaskProfileResponse {
  code: number;
  message: string;
  data: {
    user: {
      address: string;
      type: string;
      authenticatedAt: string;
    };
  };
}
