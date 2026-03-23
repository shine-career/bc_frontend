import { API_BASE_URL } from "@/types/api";
import axios from "axios";
import {
  getLocalStorageItem,
  setLocalStorageItem,
  removeLocalStorageItem,
} from "./localStorage-utils";
import { AUTH_CHANGED_EVENT } from "@/constants/auth";
import { HTTP_HEADERS } from "@/constants/http";

// Re-export auth constants from constants directory
export { AUTH_CHANGED_EVENT };

// Create axios instance with credentials for cookie-based auth
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important: sends cookies for HTTP-only cookie auth
  headers: {
    "Content-Type": HTTP_HEADERS.CONTENT_TYPE_JSON,
  },
});

export interface User {
  user_id?: string;
  id?: string | number;
  user_name?: string;
  email?: string;
  nickname?: string | null;
  avatar?: string | null;
  state?: number;
  username?: string;
  name?: string;
  phone?: string;
  telegram?: string;
  isVerified?: boolean;
  hasPassword?: boolean;
  provider?: string;
}

export interface AuthResponse {
  user?: User;
  error?: string;
}

/**
 * Initiate Google OAuth login
 * Redirects user to backend, which handles the entire OAuth flow
 */
export function loginWithGoogle() {
  window.location.href = `${API_BASE_URL}/api/v1/users/auth/google`;
}

/**
 * Get current authenticated user from backend
 * Uses HTTP-only cookies for authentication
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await apiClient.get<User>("/api/v1/users/auth/me");
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      return null; // Not authenticated
    }
    console.error("Error fetching current user:", error);
    throw error;
  }
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
  try {
    await apiClient.post("/api/v1/users/auth/logout");
  } catch (error) {
    console.error("Logout error:", error);
    // Continue even if logout fails
  }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const user = await getCurrentUser();
    return user !== null;
  } catch (error) {
    return false;
  }
}

/**
 * Set auth token and dispatch auth changed event
 * Used for token-based authentication (not cookie-based)
 */
export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;

  if (token) {
    setLocalStorageItem("auth_token", token);
  } else {
    removeLocalStorageItem("auth_token");
  }

  // Dispatch auth change event to notify other components
  window.dispatchEvent(
    new CustomEvent(AUTH_CHANGED_EVENT, { detail: { token } })
  );
}

/**
 * Check if user is logged in (synchronous check)
 * Checks localStorage for auth token or cookie-based auth
 */
export function getIsLoggedIn(): boolean {
  if (typeof window === "undefined") return false;

  // Check for token in localStorage (token-based auth)
  const token = getLocalStorageItem("auth_token");
  if (token) {
    return true;
  }

  // For cookie-based auth, we can't synchronously check cookies,
  // but we can check if there's an auth state stored
  // This is a best-effort synchronous check
  // For accurate cookie-based auth status, use getCurrentUser() instead
  return false;
}

export default apiClient;
