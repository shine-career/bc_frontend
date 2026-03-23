import type { ApiResponse } from "@/types/api";
import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const AUTH_ENDPOINTS = {
  SIGNUP: "/api/v1/users/signup",
  LOGIN: "/api/v1/users/signin",
  LOGOUT: "/api/v1/users/auth/logout",
  REFRESH_TOKEN: "/api/v1/users/refresh",
  FORGOT_PASSWORD: "/api/v1/users/forgot-password",
  RESET_PASSWORD: "/api/v1/users/reset-password",
  GOOGLE_OAUTH_CALLBACK: "/api/v1/users/auth/google/callback",
  AUTH_ME: "api/v1/users/auth/me",
  AUTH_LOGOUT: "/api/v1/users/auth/logout",
} as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface User {
  id?: string | number;
  user_id?: string | number;
  email?: string;
  username?: string;
  user_name?: string;
  nickname?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  phone?: string;
  email_activated?: boolean | number;
  telegram?: string;
  avatar?: string;
  isVerified?: boolean;
  hasWithdrawPassword?: boolean;
  hasPassword?: boolean;
  provider?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  referralCode?: string;
}

export interface SignupResponse {
  code: number;
  message: string;
  data?: { user: User; token: string };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  code: number;
  message?: string;
  data?: { token: string; user?: User };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface GoogleOAuthResponse {
  code: number;
  message?: string;
  data?: { token: string };
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function signup(data: SignupRequest): Promise<SignupResponse> {
  return apiClient.request<SignupResponse>(AUTH_ENDPOINTS.SIGNUP, {
    method: "POST",
    body: data,
  });
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  return apiClient.request<LoginResponse>(AUTH_ENDPOINTS.LOGIN, {
    method: "POST",
    body: data,
  });
}

export async function logout(
  logoutType: "CURRENT_SESSION" | "ALL_SESSIONS" = "CURRENT_SESSION"
): Promise<ApiResponse> {
  // Collect device information (only on client-side)
  let deviceInfo = undefined;
  if (typeof window !== "undefined") {
    try {
      const { getDeviceInfo } = await import("@/lib/device-utils");
      deviceInfo = getDeviceInfo();
    } catch (error) {
      console.warn("Failed to collect device info:", error);
      // Continue without device info
    }
  }

  return apiClient.request<ApiResponse>(AUTH_ENDPOINTS.LOGOUT, {
    method: "POST",
    body: {
      logout_type: logoutType,
      device_info: deviceInfo,
    },
  });
}

export async function refreshToken(): Promise<{ token: string; user: User }> {
  return apiClient.request<{ token: string; user: User }>(
    AUTH_ENDPOINTS.REFRESH_TOKEN,
    { method: "POST" }
  );
}

export async function forgotPassword(email: string): Promise<ApiResponse> {
  return apiClient.request<ApiResponse>(AUTH_ENDPOINTS.FORGOT_PASSWORD, {
    method: "POST",
    body: { email },
  });
}

export async function resetPassword(
  token: string,
  password: string
): Promise<ApiResponse> {
  return apiClient.request<ApiResponse>(AUTH_ENDPOINTS.RESET_PASSWORD, {
    method: "POST",
    body: { token, password },
  });
}
