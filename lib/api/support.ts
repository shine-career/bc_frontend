import { apiClient } from "./client";

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const SUPPORT_ENDPOINTS = {
  TICKETS: "/api/v1/support/tickets",
  CREATE_TICKET: "/api/v1/support/tickets",
} as const;

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export async function getTickets(): Promise<{
  tickets: unknown[];
}> {
  return apiClient.get<{ tickets: unknown[] }>(SUPPORT_ENDPOINTS.TICKETS);
}

export async function createTicket(
  data: unknown
): Promise<{ ticket: unknown }> {
  return apiClient.request<{ ticket: unknown }>(
    SUPPORT_ENDPOINTS.CREATE_TICKET,
    { method: "POST", body: data }
  );
}
