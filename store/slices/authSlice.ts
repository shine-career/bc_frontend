import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  SignupRequest,
  SignupResponse,
  LoginRequest,
  LoginResponse,
  User,
  API_BASE_URL,
  API_ENDPOINTS,
  ProfileResponse,
  ReferralInfoResponse,
  SetTelegramRequest,
  SetTelegramResponse,
  SetWithdrawPasswordRequest,
  SetWithdrawPasswordResponse,
  SetAvatarRequest,
  SetAvatarResponse,
  GoogleOAuthResponse,
  VerifyEmailCodeRequest,
  VerifyEmailCodeResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
  SetPasswordRequest,
  SetPasswordResponse,
  SetNameRequest,
  apiService,
} from "../../lib/api";
import { setAuthToken as setAuthTokenEvent } from "../../lib/auth";
import { setAuthCookie, clearAuthCookie } from "../../lib/auth-cookies";
import { extractErrorMessage } from "../../lib/error-utils";
import {
  cleanupLocalStorage,
  getLocalStorageItem,
  setLocalStorageItem,
  removeLocalStorageItem,
} from "../../lib/localStorage-utils";

// Auth State Interface
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signupStatus: "idle" | "loading" | "succeeded" | "failed";
  loginStatus: "idle" | "loading" | "succeeded" | "failed";
  tonAuthStatus: "idle" | "loading" | "succeeded" | "failed";
  hasPassword: boolean;
}

// Initial State
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  signupStatus: "idle",
  loginStatus: "idle",
  tonAuthStatus: "idle",
  hasPassword: false,
};

// Load auth state from localStorage
const loadAuthState = (): Partial<AuthState> => {
  if (typeof window === "undefined") return {};

  try {
    const savedToken = getLocalStorageItem("auth_token");

    if (savedToken) {
      // Set cookie when loading from localStorage
      setAuthCookie(savedToken);
      return {
        token: savedToken,
        isAuthenticated: true,
      };
    }
  } catch (error) {
    console.warn("Failed to load auth state from localStorage:", error);
  }

  return {};
};

// Save auth state to localStorage and cookies (only token, not user data)
const saveAuthState = (token: string) => {
  if (typeof window === "undefined") return;

  try {
    setLocalStorageItem("auth_token", token);
    setAuthCookie(token); // Set cookie for middleware access
  } catch (error) {
    console.warn("Failed to save auth state to localStorage:", error);
  }
};

// Clear auth state from localStorage and cookies
const clearAuthState = () => {
  if (typeof window === "undefined") return;

  try {
    removeLocalStorageItem("auth_token");
    clearAuthCookie(); // Clear cookie for middleware

    // Clean up any remaining non-essential localStorage data
    cleanupLocalStorage();
  } catch (error) {
    console.warn("Failed to clear auth state from localStorage:", error);
  }
};

// Helper function to detect if user is a Google OAuth user
// Only use reliable detection methods - provider field and localStorage flags
const isGoogleOAuthUser = (user: User | null): boolean => {
  if (!user) return false;

  // PRIMARY DETECTION: Check provider field
  if (user.provider === "google") {
    return true;
  }

  // SECONDARY DETECTION: Check localStorage flag set during Google OAuth login
  if (typeof window !== "undefined") {
    const googleOAuthFlag = getLocalStorageItem(
      `is_google_oauth_user_${user.id}`
    );
    if (googleOAuthFlag === "true") {
      return true;
    }
  }

  return false;
};

// Helper function to determine if user should use set-password (no old password) vs change-password (requires old password)
const shouldUseSetPassword = (user: User | null): boolean => {
  if (!user) return false;

  // Check if user has a login password by looking at localStorage
  // If they've set a password before, we should require the old password
  if (typeof window !== "undefined") {
    const hasSetPasswordBefore = getLocalStorageItem(
      `has_set_login_password_${user.id}`
    );
    if (hasSetPasswordBefore === "true") {
      return false; // User has set password before, require old password
    }
  }

  // For Google OAuth users who haven't set a password yet, allow setting without old password
  const isGoogleUser = isGoogleOAuthUser(user);
  if (isGoogleUser) {
    return true;
  }
  return false;
};

// API Helper Function - Now using ApiService which uses Axios
const apiRequest = async <T>(
  endpoint: string,
  config: RequestInit = {}
): Promise<T> => {
  // This function is kept for compatibility but now uses ApiService
  // which internally uses Axios
  const method = config.method || "GET";
  const headers = config.headers || {};

  if (method === "GET") {
    return apiService.get(endpoint, { headers });
  } else {
    return apiService.post(endpoint, config.body, { headers });
  }
};

// Async Thunks
export const signupUser = createAsyncThunk<
  SignupResponse,
  SignupRequest,
  { rejectValue: string }
>("auth/signupUser", async (signupData, { rejectWithValue }) => {
  try {
    // Use longer timeout for signup (30 seconds) since email sending might take time
    const response = await apiRequest<SignupResponse>(API_ENDPOINTS.SIGNUP, {
      method: "POST",
      body: JSON.stringify(signupData),
    });
    return response;
  } catch (error) {
    let errorMessage = extractErrorMessage(error, "An error occurred");

    // Check if error is due to timeout
    if (errorMessage.includes("timeout") || errorMessage.includes("exceeded")) {
      // Check if user might have been created (timeout after user creation)
      // Suggest user to try logging in instead
      errorMessage =
        "Registration request timed out. If you just registered, please try logging in. If the problem persists, please contact support.";
    }

    // Check if user already exists
    if (
      errorMessage.includes("already exists") ||
      errorMessage.includes("User with this email")
    ) {
      errorMessage =
        "An account with this email already exists. Please try logging in instead.";
    }
    return rejectWithValue(errorMessage);
  }
});

export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: string }
>("auth/loginUser", async (loginData, { rejectWithValue }) => {
  try {
    const response = await apiRequest<LoginResponse>(API_ENDPOINTS.LOGIN, {
      method: "POST",
      body: JSON.stringify(loginData),
    });
    return response;
  } catch (error) {
    const errorMessage = extractErrorMessage(error, "Login failed");
    return rejectWithValue(errorMessage);
  }
});

export const logoutUser = createAsyncThunk<
  void,
  { logoutType?: "CURRENT_SESSION" | "ALL_SESSIONS" } | void,
  { rejectValue: string }
>("auth/logoutUser", async (params, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;

    // Get logout type from params or default to CURRENT_SESSION
    const logoutType =
      params && typeof params === "object" && "logoutType" in params
        ? params.logoutType
        : "CURRENT_SESSION";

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

    // Prepare request body
    const requestBody = {
      logout_type: logoutType,
      device_info: deviceInfo,
    };

    // Try to logout using the appropriate endpoint
    // For cookie-based auth (Google OAuth), use /auth/logout
    // For token-based auth, use /api/v1/users/logout
    try {
      if (token) {
        // Try token-based logout first
        await apiRequest(API_ENDPOINTS.LOGOUT, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(requestBody),
        });
      } else {
        // No token, try cookie-based logout
        await apiRequest(API_ENDPOINTS.AUTH_LOGOUT, {
          method: "POST",
          body: JSON.stringify(requestBody),
        });
      }
    } catch (error) {
      // If token-based logout fails, try cookie-based logout as fallback
      if (token) {
        try {
          await apiRequest(API_ENDPOINTS.AUTH_LOGOUT, {
            method: "POST",
            body: JSON.stringify(requestBody),
          });
        } catch (cookieError) {
          console.warn("Both logout methods failed:", {
            tokenError: error,
            cookieError,
          });
        }
      } else {
        console.warn("Logout request failed:", error);
      }
    }
  } catch (error) {
    // Even if logout fails on server, we should clear local state
    console.warn("Logout request failed:", error);
  }
});

export const refreshToken = createAsyncThunk<
  { token: string; user: User },
  void,
  { rejectValue: string }
>("auth/refreshToken", async (_, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;

    if (!token) {
      throw new Error("No token available");
    }

    const response = await apiRequest<{ token: string; user: User }>(
      API_ENDPOINTS.REFRESH_TOKEN,
      {
        method: "POST",
        headers: {
          Authorization: `${token}`,
        },
      }
    );

    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Token refresh failed"
    );
  }
});

// Fetch current profile (requires auth)
// Supports both token-based (Authorization header) and cookie-based (HTTP-only cookie) auth
export const fetchProfile = createAsyncThunk<
  ProfileResponse,
  void,
  { rejectValue: string }
>("auth/fetchProfile", async (_, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;

    // Determine which endpoint to use based on auth method
    let endpoint: string;
    const config: any = {
      method: "GET",
    };

    if (token) {
      // Use token-based auth (Authorization header) - use existing profile endpoint
      // Backend expects "Bearer <token>" format (see auth_middleware.rs)
      config.headers = { Authorization: `Bearer ${token}` };
      endpoint = API_ENDPOINTS.PROFILE;
    } else {
      // Use cookie-based auth (HTTP-only cookie) - use /auth/me endpoint
      endpoint = API_ENDPOINTS.AUTH_ME;
    }

    const response = await apiRequest<ProfileResponse>(endpoint, config);

    return response;
  } catch (error) {
    console.error("Profile API error:", error);
    const errorMessage = extractErrorMessage(error, "Failed to fetch profile");
    console.error("Error details:", {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : undefined,
    });
    return rejectWithValue(errorMessage);
  }
});

// Fetch referral info
export const fetchReferralInfo = createAsyncThunk<
  ReferralInfoResponse,
  void,
  { rejectValue: string }
>("auth/fetchReferralInfo", async (_, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");
    const response = await apiRequest<ReferralInfoResponse>(
      API_ENDPOINTS.REFERRAL_INFO,
      {
        method: "GET",
        headers: { Authorization: `${token}` },
      }
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to fetch referral info"
    );
  }
});

// Set Telegram username
export const setTelegram = createAsyncThunk<
  SetTelegramResponse,
  SetTelegramRequest,
  { rejectValue: string }
>("auth/setTelegram", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");
    const response = await apiRequest<SetTelegramResponse>(
      API_ENDPOINTS.SET_TELEGRAM,
      {
        method: "POST",
        headers: { Authorization: `${token}` },
        body: JSON.stringify(payload),
      }
    );
    return response;
  } catch (error) {
    const errorMessage = extractErrorMessage(error, "Failed to set telegram");
    return rejectWithValue(errorMessage);
  }
});

// Set Withdrawal Password
export const setWithdrawPassword = createAsyncThunk<
  SetWithdrawPasswordResponse,
  SetWithdrawPasswordRequest,
  { rejectValue: string }
>(
  "auth/setWithdrawPassword",
  async (payload, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;
      if (!token) throw new Error("Not authenticated");
      const response = await apiRequest<SetWithdrawPasswordResponse>(
        API_ENDPOINTS.SET_WITHDRAW_PASSWORD,
        {
          method: "POST",
          headers: { Authorization: `${token}` },
          body: JSON.stringify(payload),
        }
      );
      return response;
    } catch (error) {
      const errorMessage = extractErrorMessage(
        error,
        "Failed to set withdrawal password"
      );
      return rejectWithValue(errorMessage);
    }
  }
);

// Set Avatar
export const setAvatar = createAsyncThunk<
  SetAvatarResponse,
  SetAvatarRequest,
  { rejectValue: string }
>("auth/setAvatar", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const response = await apiRequest<SetAvatarResponse>(
      API_ENDPOINTS.SET_AVATAR,
      {
        method: "POST",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
    return response;
  } catch (error) {
    const errorMessage = extractErrorMessage(error, "Failed to set avatar");
    return rejectWithValue(errorMessage);
  }
});

// Request email verification code (sent via email)
export const requestEmailVerification = createAsyncThunk<
  { code: number; message?: string },
  void,
  { rejectValue: string }
>("auth/requestEmailVerification", async (_, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");
    const response = await apiRequest<{ code: number; message?: string }>(
      API_ENDPOINTS.VERIFY_EMAIL,
      {
        method: "POST",
        headers: { Authorization: `${token}` },
      }
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to request verification"
    );
  }
});

// Change account password
export const changeAccountPassword = createAsyncThunk<
  { code: number; message?: string },
  { password: string; newPassword: string },
  { rejectValue: string }
>(
  "auth/changeAccountPassword",
  async (payload, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;
      if (!token) throw new Error("Not authenticated");
      const response = await apiRequest<{ code: number; message?: string }>(
        API_ENDPOINTS.CHANGE_PASSWORD,
        {
          method: "POST",
          headers: { Authorization: `${token}` },
          body: JSON.stringify(payload),
        }
      );
      return response;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to change password"
      );
    }
  }
);

// Set display name
export const setDisplayName = createAsyncThunk<
  { code: number; message?: string; data?: { name: string } },
  { name: string },
  { rejectValue: string }
>("auth/setDisplayName", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const requestPayload: SetNameRequest = { username: payload.name };
    const response = await apiRequest<{
      code: number;
      message?: string;
      data?: { name: string };
    }>(API_ENDPOINTS.SET_NAME, {
      method: "POST",
      headers: { Authorization: `${token}` },
      body: JSON.stringify(requestPayload),
    });
    return response;
  } catch (error) {
    const errorMessage = extractErrorMessage(error, "Failed to set name");
    return rejectWithValue(errorMessage);
  }
});

// Set phone number
export const setPhone = createAsyncThunk<
  { code: number; message?: string; data?: { phone: string } },
  { phone: string },
  { rejectValue: string }
>("auth/setPhone", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");
    const response = await apiRequest<{
      code: number;
      message?: string;
      data?: { phone: string };
    }>(API_ENDPOINTS.SET_PHONE, {
      method: "POST",
      headers: { Authorization: `${token}` },
      body: JSON.stringify(payload),
    });
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Failed to set phone"
    );
  }
});

// Google OAuth login
export const googleLogin = createAsyncThunk<
  GoogleOAuthResponse,
  { code: string },
  { rejectValue: string }
>("auth/googleLogin", async (payload, { rejectWithValue }) => {
  try {
    // Support both API JSON and redirected token patterns
    let response: GoogleOAuthResponse;

    // If payload.code is actually a JWT token (set by server redirect), use it directly
    if (payload.code && payload.code.split(".").length === 3) {
      response = { code: 200, data: { token: payload.code } };
    } else {
      response = await apiRequest<GoogleOAuthResponse>(
        `${API_ENDPOINTS.GOOGLE_OAUTH_CALLBACK}?code=${payload.code}`,
        { method: "GET" }
      );
    }
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Google login failed"
    );
  }
});

// Verify email with confirmation code
export const verifyEmailCode = createAsyncThunk<
  VerifyEmailCodeResponse,
  VerifyEmailCodeRequest,
  { rejectValue: string }
>("auth/verifyEmailCode", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const response = await apiRequest<VerifyEmailCodeResponse>(
      API_ENDPOINTS.VERIFY_EMAIL_CODE,
      {
        method: "POST",
        headers: { Authorization: `${token}` },
        body: JSON.stringify(payload),
      }
    );
    return response;
  } catch (error) {
    // Use extractErrorMessage to get user-friendly message from backend
    const errorMessage = extractErrorMessage(
      error,
      "Invalid or expired verification code. Please try again."
    );
    return rejectWithValue(errorMessage);
  }
});

// Change password
export const changePassword = createAsyncThunk<
  ChangePasswordResponse,
  ChangePasswordRequest,
  { rejectValue: string }
>("auth/changePassword", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const response = await apiRequest<ChangePasswordResponse>(
      API_ENDPOINTS.CHANGE_PASSWORD,
      {
        method: "POST",
        headers: { Authorization: `${token}` },
        body: JSON.stringify(payload),
      }
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Password change failed"
    );
  }
});

// Set password (for Google OAuth users who don't have a known password)
export const setPassword = createAsyncThunk<
  SetPasswordResponse,
  SetPasswordRequest,
  { rejectValue: string }
>("auth/setPassword", async (payload, { rejectWithValue, getState }) => {
  try {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) throw new Error("Not authenticated");

    const response = await apiRequest<SetPasswordResponse>(
      API_ENDPOINTS.SET_PASSWORD,
      {
        method: "POST",
        headers: { Authorization: `${token}` },
        body: JSON.stringify(payload),
      }
    );
    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Password setting failed"
    );
  }
});

// MetaMask Wallet Authentication
export const metamaskLogin = createAsyncThunk<
  { token: string; user: any; address: string },
  void,
  { rejectValue: string }
>("auth/metamaskLogin", async (_, { rejectWithValue }) => {
  try {
    // Import MetaMaskService dynamically to avoid SSR issues
    const { metaMaskService } = await import("@/lib/metamask");

    const result = await metaMaskService.login();
    return result;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "MetaMask authentication failed"
    );
  }
});

// Trust Wallet Authentication
export const trustWalletLogin = createAsyncThunk<
  { token: string; user: any; address: string },
  void,
  { rejectValue: string }
>("auth/trustWalletLogin", async (_, { rejectWithValue }) => {
  try {
    // Import TrustWalletService dynamically to avoid SSR issues
    const { trustWalletService } = await import("@/lib/trustwallet");

    const result = await trustWalletService.login();
    return result;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error
        ? error.message
        : "Trust Wallet authentication failed"
    );
  }
});

// TON Wallet Authentication
export const tonLogin = createAsyncThunk<
  { token: string; user: any },
  {
    address: string;
    signature: string;
    message: string;
    walletStateInit?: string;
  },
  { rejectValue: string }
>("auth/tonLogin", async (payload, { rejectWithValue }) => {
  try {
    // Import TonAuthService dynamically to avoid SSR issues
    const { TonAuthService } = await import("@/lib/tonAuthService");

    const response = await TonAuthService.authenticateWithTon(
      payload.address,
      payload.signature,
      payload.message,
      payload.walletStateInit
    );

    return response;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "TON authentication failed"
    );
  }
});

// Auth Slice
const authSlice = createSlice({
  name: "auth",
  initialState: {
    ...initialState,
    ...loadAuthState(),
  },
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },

    // Clear signup status
    clearSignupStatus: (state) => {
      state.signupStatus = "idle";
    },

    // Clear login status
    clearLoginStatus: (state) => {
      state.loginStatus = "idle";
    },

    // Clear TON auth status
    clearTonAuthStatus: (state) => {
      state.tonAuthStatus = "idle";
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Manual logout (clear state without API call)
    manualLogout: (state) => {
      // Clear email verification status from localStorage before clearing user
      if (state.user?.id && typeof window !== "undefined") {
        removeLocalStorageItem(`email_verified_${state.user.id}`);
      }
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.signupStatus = "idle";
      state.loginStatus = "idle";
      clearAuthState();
      apiService.removeAuthToken();
    },

    // Update user profile
    updateUserProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        saveAuthState(state.token!);
      }
    },

    // Mock login for testing (development only)
    mockLogin: (state) => {
      const mockUser: User = {
        id: "test_user_123",
        user_id: "test_user_123",
        email: "test@example.com",
        username: "testuser",
        user_name: "testuser",
        nickname: "测试用户",
        name: "测试用户",
        avatar: "1",
        isVerified: true,
        email_activated: true,
        hasPassword: true,
        hasWithdrawPassword: false,
        provider: "email",
        phone: "1",
        telegram: "1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const mockToken = "mock_token_" + Date.now();

      state.user = mockUser;
      state.token = mockToken;
      state.isAuthenticated = true;
      state.loginStatus = "succeeded";
      state.error = null;
      state.isLoading = false;

      saveAuthState(mockToken);
      apiService.setAuthToken(mockToken);
      setAuthTokenEvent(mockToken);

      // eslint-disable-next-line no-console
      console.log("✅ Mock login successful:", {
        user: mockUser,
        token: mockToken.substring(0, 20) + "...",
      });
    },
  },
  extraReducers: (builder) => {
    // Signup cases
    builder
      .addCase(signupUser.pending, (state) => {
        state.isLoading = true;
        state.signupStatus = "loading";
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.signupStatus = "succeeded";
        state.error = null;

        if (action.payload.data) {
          const userData = action.payload.data.user;
          // Map backend user data to frontend User format
          // Backend returns JSON with: id (renamed from user_id), email, username (renamed from user_name),
          // name (renamed from nickname), avatar, isVerified (renamed from email_activated), provider (renamed from auth_provider)
          state.user = userData
            ? {
                id: (userData as any).id || userData.user_id,
                email: userData.email,
                username: (userData as any).username || userData.user_name,
                name:
                  (userData as any).name ||
                  userData.nickname ||
                  userData.user_name,
                avatar: userData.avatar,
                isVerified:
                  (userData as any).isVerified === 1 ||
                  userData.email_activated === 1,
                provider: (userData as any).provider || "email",
              }
            : null;
          state.token = action.payload.data.token;
          state.isAuthenticated = true;
          saveAuthState(action.payload.data.token);
          apiService.setAuthToken(action.payload.data.token);
          // Notify app-level listeners (real-time state updates)
          setAuthTokenEvent(action.payload.data.token);
        }
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.isLoading = false;
        state.signupStatus = "failed";
        state.error = action.payload || "Signup failed";
      });

    // Login cases
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.loginStatus = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "succeeded";
        state.error = null;

        if (action.payload.data) {
          state.user = action.payload.data.user ?? null;
          state.token = action.payload.data.token;
          state.isAuthenticated = true;
          saveAuthState(action.payload.data.token);
          apiService.setAuthToken(action.payload.data.token);
          // Notify listeners
          setAuthTokenEvent(action.payload.data.token);
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "failed";
        state.error = action.payload || "Login failed";
      });

    // Logout cases
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        // Clear email verification status from localStorage before clearing user
        if (state.user?.id && typeof window !== "undefined") {
          removeLocalStorageItem(`email_verified_${state.user.id}`);
        }
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
        state.signupStatus = "idle";
        state.loginStatus = "idle";
        clearAuthState();
        apiService.removeAuthToken();
        setAuthTokenEvent(null);
      })
      .addCase(logoutUser.rejected, (state) => {
        // Even if logout fails on server, clear local state
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
        state.signupStatus = "idle";
        state.loginStatus = "idle";
        clearAuthState();
        apiService.removeAuthToken();
        setAuthTokenEvent(null);
      });

    // Refresh token cases
    builder
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        saveAuthState(action.payload.token);
      })
      .addCase(refreshToken.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        clearAuthState();
      })

      // Fetch profile cases
      .addCase(fetchProfile.fulfilled, (state, action) => {
        // Handle both response formats:
        // 1. Standard API response: { code, message, data: { ... } }
        // 2. Direct user object from /auth/me: { user_id, user_name, email, ... }
        let userData: any = null;

        if (action.payload.data) {
          // Standard API response format
          userData = action.payload.data;
        } else if (
          (action.payload as any).user_id ||
          (action.payload as any).email
        ) {
          // Direct user object from /auth/me endpoint
          userData = action.payload;
        }

        if (userData) {
          // Normalize avatar to absolute URL for consistent rendering across app
          const normalizedAvatar = userData.avatar
            ? userData.avatar.startsWith("/")
              ? `${API_BASE_URL}${userData.avatar}`
              : userData.avatar.startsWith("http")
                ? userData.avatar
                : `${API_BASE_URL}/${userData.avatar}`
            : undefined;

          // Map backend user fields to frontend user format
          // Backend /auth/me returns: user_id, user_name, email, nickname, avatar, state
          // Frontend expects: id, email, name, avatar, etc.
          state.user = {
            id: userData.id || userData.user_id,
            email: userData.email,
            name: userData.name || userData.nickname || userData.user_name,
            username: userData.username || userData.user_name,
            phone: userData.phone,
            telegram: userData.telegram,
            avatar: normalizedAvatar,
            isVerified:
              userData.isVerified ||
              userData.email_verified ||
              userData.email_activated === 1, // Handle both field names
            hasWithdrawPassword:
              "withdrawal_password" in (userData as Record<string, unknown>)
                ? !!(userData as any).withdrawal_password
                : false, // Map if present
            hasPassword: userData.hasPassword, // Whether user has set a login password
            provider:
              state.user?.provider ||
              (userData.google_open_id ? "google" : undefined), // Preserve or detect provider
          };

          // Set authenticated state when profile is successfully fetched
          state.isAuthenticated = true;

          // Update stored user if token exists
          if (state.token) {
            saveAuthState(state.token);
          }
        }
      })
      // Update telegram locally after successful set
      .addCase(setTelegram.fulfilled, (state, action) => {
        if (state.user && action.payload.data?.telegram) {
          state.user = {
            ...state.user,
            telegram: action.payload.data.telegram,
          };
          if (state.token) saveAuthState(state.token);
        }
      })
      // Update avatar locally after successful set
      .addCase(setAvatar.fulfilled, (state, action) => {
        const data = action.payload?.data;
        if (state.user && data?.path) {
          // Construct the full avatar URL
          const avatarUrl = data.path.startsWith("http")
            ? data.path
            : `${API_BASE_URL}${data.path.startsWith("/") ? "" : "/"}${data.path}`;

          state.user = { ...state.user, avatar: avatarUrl };
          if (state.token) saveAuthState(state.token);
        }
      })
      .addCase(setDisplayName.fulfilled, (state, action) => {
        // Only log success - don't update state locally
        // Fresh data will be fetched from database via fetchProfile
        if (action.payload.code === 200 || action.payload.code === 0) {
          console.info(
            "Backend confirmed display name update - fresh data will be fetched from database"
          );
        } else {
          // Backend returned error - don't update state
          console.warn(
            "Backend rejected display name update:",
            action.payload.message
          );
          state.error =
            action.payload.message || "Failed to update display name";
        }
      })
      .addCase(setDisplayName.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Failed to set name";
      })
      .addCase(setPhone.fulfilled, (state, action) => {
        if (!state.user) state.user = {};
        if (action.payload.data?.phone) {
          state.user = { ...state.user, phone: action.payload.data.phone };
          if (state.token) saveAuthState(state.token);
        }
      })
      // Update withdrawal password status after successful set
      .addCase(setWithdrawPassword.fulfilled, (state, action) => {
        if (state.user) {
          state.user = { ...state.user, hasWithdrawPassword: true };
          if (state.token) saveAuthState(state.token);
        }
      })
      .addCase(googleLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.data?.token) {
          state.token = action.payload.data.token;
          state.isAuthenticated = true;
          apiService.setAuthToken(action.payload.data.token);

          // Set provider field for Google OAuth user
          if (state.user) {
            state.user.provider = "google";
          } else {
            // If user is not loaded yet, create a minimal user object with provider
            state.user = { provider: "google" };
          }

          // Mark this user as a Google OAuth user in localStorage
          if (typeof window !== "undefined" && state.user?.id) {
            setLocalStorageItem(
              `is_google_oauth_user_${state.user.id}`,
              "true"
            );
          }

          // Always save auth state with token, even if user is not loaded yet
          saveAuthState(action.payload.data.token);
          window.dispatchEvent(new CustomEvent("AUTH_CHANGED_EVENT"));
        }
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Google login failed";
      })
      // Email verification cases
      .addCase(verifyEmailCode.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyEmailCode.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.data?.verified && state.user) {
          state.user.isVerified = true;
          if (state.token) {
            saveAuthState(state.token);
            // Also save to localStorage for persistent verification status
            if (typeof window !== "undefined") {
              setLocalStorageItem(
                `email_verified_${state.user.id}`,
                JSON.stringify(true)
              );
            }
          }
        }
      })
      .addCase(verifyEmailCode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Email verification failed";
      })
      // Change password cases
      .addCase(changePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.isLoading = false;

        // Mark that user has set a login password before logging out
        if (state.user?.id && typeof window !== "undefined") {
          setLocalStorageItem(
            `has_set_login_password_${state.user.id}`,
            "true"
          );
        }

        // Force logout after successful password change
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
        state.signupStatus = "idle";
        state.loginStatus = "idle";
        // Clear auth state from localStorage
        clearAuthState();
        apiService.removeAuthToken();
        setAuthTokenEvent(null);
        // Dispatch auth change event
        window.dispatchEvent(new CustomEvent("AUTH_CHANGED_EVENT"));
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Password change failed";
      })
      // Set password cases (for Google OAuth users)
      .addCase(setPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(setPassword.fulfilled, (state, action) => {
        state.isLoading = false;

        // Mark that user has set a login password before logging out
        if (state.user?.id && typeof window !== "undefined") {
          setLocalStorageItem(
            `has_set_login_password_${state.user.id}`,
            "true"
          );
        }

        // Force logout after successful password setting
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
        state.signupStatus = "idle";
        state.loginStatus = "idle";
        // Clear auth state from localStorage
        clearAuthState();
        apiService.removeAuthToken();
        setAuthTokenEvent(null);
        // Dispatch auth change event
        window.dispatchEvent(new CustomEvent("AUTH_CHANGED_EVENT"));
      })
      .addCase(setPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Password setting failed";
      })
      // TON Login cases
      .addCase(tonLogin.pending, (state) => {
        state.isLoading = true;
        state.tonAuthStatus = "loading";
        state.error = null;
      })
      .addCase(tonLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tonAuthStatus = "succeeded";
        state.loginStatus = "succeeded";
        state.error = null;

        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
          saveAuthState(action.payload.token);
          apiService.setAuthToken(action.payload.token);
          // Notify listeners
          setAuthTokenEvent(action.payload.token);
        }
      })
      .addCase(tonLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.tonAuthStatus = "failed";
        state.error = action.payload || "TON authentication failed";
      })
      // MetaMask Login cases
      .addCase(metamaskLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(metamaskLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "succeeded";
        state.error = null;

        if (action.payload) {
          state.user = action.payload.user || {
            address: action.payload.address,
          };
          state.token = action.payload.token;
          state.isAuthenticated = true;
          saveAuthState(action.payload.token);
          apiService.setAuthToken(action.payload.token);
          // Notify listeners
          setAuthTokenEvent(action.payload.token);
        }
      })
      .addCase(metamaskLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "failed";
        state.error = action.payload || "MetaMask login failed";
      })
      // Trust Wallet Login cases
      .addCase(trustWalletLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(trustWalletLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "succeeded";
        state.error = null;

        if (action.payload) {
          state.user = action.payload.user || {
            address: action.payload.address,
          };
          state.token = action.payload.token;
          state.isAuthenticated = true;
          saveAuthState(action.payload.token);
          apiService.setAuthToken(action.payload.token);
          // Notify listeners
          setAuthTokenEvent(action.payload.token);
        }
      })
      .addCase(trustWalletLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.loginStatus = "failed";
        state.error = action.payload || "Trust Wallet login failed";
      });
  },
});

export const {
  clearError,
  clearSignupStatus,
  clearLoginStatus,
  clearTonAuthStatus,
  setLoading,
  manualLogout,
  updateUserProfile,
  mockLogin,
} = authSlice.actions;

// Helper function to determine if email verification buttons should be shown
// Clean conditional logic based on provider and verification status
const shouldShowEmailVerificationButtons = (user: User | null): boolean => {
  if (!user) {
    return true; // Show buttons if no user data
  }

  const isGoogleUser = isGoogleOAuthUser(user);
  // Hide buttons if user is Google OAuth (already verified by Google)
  if (isGoogleUser) {
    return false;
  }

  // Hide buttons if email is already verified
  if (user.isVerified) {
    return false;
  }

  return true;
};

// Export helper functions for detecting Google OAuth users and password setting logic
export {
  isGoogleOAuthUser,
  shouldUseSetPassword,
  shouldShowEmailVerificationButtons,
  // canSetWithdrawalPassword,
};

export default authSlice.reducer;
