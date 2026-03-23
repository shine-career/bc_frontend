import type { User } from "./auth";
import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const PROFILE_ENDPOINTS = {
  PROFILE: "/api/v1/users/profile",
  UPDATE_PROFILE: "/api/v1/users/profile",
  VERIFY_EMAIL_CODE: "/api/v1/users/confirm-email-code",
  SET_TELEGRAM: "/api/v1/users/set-telegram",
  SET_WITHDRAW_PASSWORD: "/api/v1/users/set-withdrawal-password",
  SET_AVATAR: "/api/v1/users/set-avatar",
  VERIFY_EMAIL: "/api/v1/users/verify-email",
  CHANGE_PASSWORD: "/api/v1/users/change-password",
  SET_NAME: "/api/v1/users/set-name",
  SET_PHONE: "/api/v1/users/set-phone",
  SET_PASSWORD: "/api/v1/users/set-password",
} as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  username?: string;
  avatar?: string;
}

export interface ProfileResponse {
  code?: number;
  message?: string;
  data?: {
    id?: number | string;
    email: string;
    name?: string;
    phone?: string;
    telegram?: string;
    avatar?: string;
    isVerified?: boolean;
    email_verified?: boolean;
    hasPassword?: boolean;
  };
  user_id?: string;
  user_name?: string;
  nickname?: string | null;
  avatar?: string | null;
  state?: number;
  email?: string;
  id?: number | string;
  name?: string;
  phone?: string;
  telegram?: string;
  isVerified?: boolean;
  email_verified?: boolean;
  hasPassword?: boolean;
}

export interface SetTelegramRequest {
  telegram: string;
}

export interface SetTelegramResponse {
  code: number;
  message?: string;
  data?: { telegram: string };
}

export interface SetWithdrawPasswordRequest {
  password: string;
  oldPassword?: string;
  loginPassword: string;
}

export interface SetWithdrawPasswordResponse {
  code: number;
  message?: string;
}

export interface SetAvatarRequest {
  imageBase64: string;
}

export interface SetAvatarResponse {
  code: number;
  message?: string;
  data?: { path: string };
}

export interface VerifyEmailResponse {
  code: number;
  message?: string;
}

export interface VerifyEmailCodeRequest {
  code: string;
}

export interface VerifyEmailCodeResponse {
  code: number;
  message: string;
  data?: { verified: boolean };
}

export interface ChangePasswordRequest {
  password: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  code: number;
  message?: string;
}

export interface SetPasswordRequest {
  newPassword: string;
}

export interface SetPasswordResponse {
  code: number;
  message?: string;
}

export interface SetNameRequest {
  username: string;
}

export interface SetNameResponse {
  code: number;
  message?: string;
  data?: { name: string };
}

export interface SetPhoneRequest {
  phone: string;
}

export interface SetPhoneResponse {
  code: number;
  message?: string;
  data?: { phone: string };
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function getProfile(): Promise<{ user: User }> {
  return apiClient.get<{ user: User }>(PROFILE_ENDPOINTS.PROFILE);
}

export async function updateProfile(
  data: Partial<User>
): Promise<{ user: User }> {
  return apiClient.request<{ user: User }>(PROFILE_ENDPOINTS.UPDATE_PROFILE, {
    method: "PUT",
    body: data,
  });
}

export async function verifyEmailCode(
  data: VerifyEmailCodeRequest
): Promise<VerifyEmailCodeResponse> {
  return apiClient.request<VerifyEmailCodeResponse>(
    PROFILE_ENDPOINTS.VERIFY_EMAIL_CODE,
    { method: "POST", body: data }
  );
}
