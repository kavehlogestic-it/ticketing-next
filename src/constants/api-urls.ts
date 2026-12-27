/**
 * Backend address and endpoints. Server-side only: browsers reach the backend
 * through this app (see next.config.mjs and app/api/attachments).
 */
export const API_BASE_URL =
  process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://192.168.77.10:6040";

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    ME: "/api/auth/me",
  },
  TICKETS: {
    LIST: "/api/tickets",
    STATS: "/api/tickets/stats",
    DETAIL: (id: number | string) => `/api/tickets/${id}`,
    CREATE: "/api/tickets",
    REPLY: (id: number | string) => `/api/tickets/${id}/reply`,
    CHANGE_STATUS: (id: number | string) => `/api/tickets/${id}/status`,
    CLOSE: (id: number | string) => `/api/tickets/${id}/close`,
    RATE: (id: number | string) => `/api/tickets/${id}/rate`,
    ATTACHMENT: (fileName: string) => `/ticketAttachments/${encodeURIComponent(fileName)}`,
  },
  GROUPS: {
    TICKET_GROUPS: "/api/ticket-groups",
    TICKET_GROUP: (id: number) => `/api/ticket-groups/${id}`,
    USER_GROUPS: "/api/user-groups",
  },
  ACCOUNTS: {
    LIST: "/api/accounts",
    OPTIONS: "/api/accounts/options",
    DETAIL: (id: number) => `/api/accounts/${id}`,
  },
} as const;
