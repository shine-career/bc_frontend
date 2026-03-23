import { API_BASE_URL, type RequestConfig } from "@/types/api";
import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/axios";
import { validateJWT } from "@/lib/jwt";
import { getLocalStorageItem } from "@/lib/localStorage-utils";

function buildQueryString(
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  if (!params || Object.keys(params).length === 0) return "";
  const entries = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => [k, String(v)] as [string, string]);
  const qs = new URLSearchParams(entries).toString();
  return qs ? `?${qs}` : "";
}

function toRecordHeaders(h: HeadersInit | undefined): Record<string, string> {
  if (!h) return {};
  if (Array.isArray(h)) return Object.fromEntries(h as [string, string][]);
  if (h instanceof Headers) return Object.fromEntries(h.entries());
  return h as Record<string, string>;
}

export type ApiClient = {
  get<T>(
    endpoint: string,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T>;
  post<T>(
    endpoint: string,
    data?: unknown,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T>;
  put<T>(
    endpoint: string,
    data?: unknown,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T>;
  delete<T>(
    endpoint: string,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T>;
  request<T>(
    endpoint: string,
    config: {
      method: RequestConfig["method"];
      body?: unknown;
      headers?: HeadersInit;
      timeout?: number;
    }
  ): Promise<T>;
  getWithParams<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>
  ): Promise<T>;
  deleteWithParams<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>
  ): Promise<T>;
  setAuthToken(token: string): void;
  removeAuthToken(): void;
};

class ApiClientImpl implements ApiClient {
  private defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
  };

  constructor(_baseURL: string = API_BASE_URL) {
    if (typeof window === "undefined") return;
    try {
      const token = getLocalStorageItem("auth_token");
      if (token) this.setAuthToken(token);
    } catch {
      // ignore
    }
  }

  setAuthToken(token: string): void {
    const validation = validateJWT(token);
    if (!validation.isValid) {
      console.warn("Setting invalid token:", validation.error);
    } else if (validation.isExpired) {
      console.warn("Setting expired token:", validation.error);
    }
    this.defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  removeAuthToken(): void {
    delete this.defaultHeaders["Authorization"];
  }

  async get<T>(
    endpoint: string,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "GET" });
  }

  async post<T>(
    endpoint: string,
    data?: unknown,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "POST", body: data });
  }

  async put<T>(
    endpoint: string,
    data?: unknown,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "PUT", body: data });
  }

  async delete<T>(
    endpoint: string,
    config?: { headers?: HeadersInit; timeout?: number }
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "DELETE" });
  }

  async request<T>(
    endpoint: string,
    config: {
      method: RequestConfig["method"];
      body?: unknown;
      headers?: HeadersInit;
      timeout?: number;
    }
  ): Promise<T> {
    const headers = {
      ...this.defaultHeaders,
      ...toRecordHeaders(config.headers),
    };
    const { method = "GET", body, timeout } = config;
    const axiosConfig = { headers, ...(timeout != null && { timeout }) };
    try {
      if (method === "GET") return await apiGet<T>(endpoint, axiosConfig);
      if (method === "PUT") return await apiPut<T>(endpoint, body, axiosConfig);
      if (method === "DELETE") return await apiDelete<T>(endpoint, axiosConfig);
      return await apiPost<T>(endpoint, body, axiosConfig);
    } catch (e) {
      if (e instanceof Error) throw e;
      throw new Error("Network error occurred");
    }
  }

  getWithParams<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>
  ): Promise<T> {
    return this.get<T>(`${path}${buildQueryString(params)}`);
  }

  deleteWithParams<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined | null>
  ): Promise<T> {
    return this.delete<T>(`${path}${buildQueryString(params)}`);
  }
}

export const apiClient = new ApiClientImpl();
export { buildQueryString };
