import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL } from "../types/api";
import {
  HTTP_TIMEOUT,
  REDIRECT_COOLDOWN,
  SKIP_REDIRECT_ENDPOINTS,
  HTTP_HEADERS,
} from "@/constants/http";
import { extractErrorMessage, extractErrorDetails } from "./error-utils";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
} from "./localStorage-utils";

// Create axios instance with base configuration
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: HTTP_TIMEOUT,
  withCredentials: true, // Important: sends cookies for HTTP-only cookie auth
  headers: {
    "Content-Type": HTTP_HEADERS.CONTENT_TYPE_JSON_UTF8,
    "X-request-id": crypto.randomUUID(),
  },
});

// Flag to prevent redirect loops
let isRedirecting = false;
let lastRedirectTime = 0;

// Request interceptor to add auth token and check expiration
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from localStorage (client-side) or from Redux store
    if (typeof window !== "undefined") {
      const token = getLocalStorageItem("auth_token");
      if (token) {
        // Backend expects "Bearer <token>" format (see auth_middleware.rs)
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error: AxiosError) => {
    console.error("Axios Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle responses and errors
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Only log in development
    if (process.env.NODE_ENV === "development") {
    }
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    // Only log errors in development
    if (process.env.NODE_ENV === "development") {
      // eslint-disable-next-line no-console
      console.log("Axios Response Error:", {
        status,
        url,
        message: error.message,
      });
    }

    // Handle specific error cases
    if (status === 401 || status === 403) {
      // Endpoints that should NOT trigger redirect (let components handle these)
      const shouldSkipRedirect = SKIP_REDIRECT_ENDPOINTS.some((endpoint) =>
        url.includes(endpoint)
      );

      if (shouldSkipRedirect) {
        // Let the component handle the error
        return Promise.reject(error);
      }

      // Prevent redirect loops
      const now = Date.now();
      const timeSinceLastRedirect = now - lastRedirectTime;
      const isInCooldown = timeSinceLastRedirect < REDIRECT_COOLDOWN;

      if (isRedirecting || isInCooldown) {
        // Already redirecting or in cooldown, don't redirect again
        return Promise.reject(error);
      }

      // Check if we're already on the home page
      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;
        if (currentPath === "/" || currentPath.startsWith("/auth")) {
          // Already on home or auth page, don't redirect
          return Promise.reject(error);
        }

        // Set redirect flag and timestamp
        isRedirecting = true;
        lastRedirectTime = now;

        // Clear all auth-related data
        removeLocalStorageItem("auth_token");
        removeLocalStorageItem("auth_state");

        // Clear any email verification status
        const keys = Object.keys(localStorage);
        keys.forEach((key) => {
          if (key.startsWith("email_verified_")) {
            removeLocalStorageItem(key);
          }
        });

        // Reset redirect flag after a delay
        setTimeout(() => {
          isRedirecting = false;
        }, REDIRECT_COOLDOWN);

        // Redirect to home page
        if (process.env.NODE_ENV === "development") {
          console.info("Authentication error - redirecting to home");
        }
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

// Generic API request function
export const apiRequest = async <T>(
  endpoint: string,
  config: AxiosRequestConfig = {}
): Promise<T> => {
  try {
    // Use config timeout if provided, otherwise use instance default (10s)
    const timeout = config.timeout || axiosInstance.defaults.timeout;
    const finalConfig = {
      url: endpoint,
      timeout,
      ...config,
    };

    const response = await axiosInstance.request<T>(finalConfig);
    return response.data;
  } catch (error) {
    // Extract proper error message from backend response
    const errorMessage = extractErrorMessage(error, "Request failed");
    const errorDetails = extractErrorDetails(error);

    // eslint-disable-next-line no-console
    console.log("API Request Error:", {
      endpoint,
      message: errorMessage,
      status: errorDetails.status,
      data: errorDetails.data,
      config,
    });

    // Preserve the original error structure instead of throwing a new Error
    throw error;
  }
};

// Specific API methods
export const apiGet = <T>(
  endpoint: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  return apiRequest<T>(endpoint, { ...config, method: "GET" });
};

export const apiPost = <T>(
  endpoint: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  return apiRequest<T>(endpoint, { ...config, method: "POST", data });
};

export const apiPut = <T>(
  endpoint: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  return apiRequest<T>(endpoint, { ...config, method: "PUT", data });
};

export const apiDelete = <T>(
  endpoint: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  return apiRequest<T>(endpoint, { ...config, method: "DELETE" });
};

// Export the axios instance for direct use if needed
export default axiosInstance;
