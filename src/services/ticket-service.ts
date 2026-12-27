import "server-only";

import { API_ENDPOINTS } from "@/constants/api-urls";
import { api } from "@/lib/api/client";
import type {
  PaginatedTickets,
  TicketDetail,
  TicketFilterParams,
  TicketStats,
  TicketSummary,
} from "@/types/ticket";

export async function getTickets(
  params: TicketFilterParams = {},
  token?: string | null,
): Promise<PaginatedTickets> {
  const queryParams: Record<string, string | number | undefined> = {
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 20,
  };

  if (params.status && params.status !== "all") {
    queryParams.status = params.status;
  }
  if (params.search && params.search.trim() !== "") {
    queryParams.search = params.search.trim();
  }
  if (
    params.userGroupType !== undefined &&
    params.userGroupType !== null &&
    String(params.userGroupType) !== "" &&
    String(params.userGroupType) !== "all"
  ) {
    queryParams.userGroupType = Number(params.userGroupType);
  }

  const response = await api.get<PaginatedTickets | TicketSummary[]>(API_ENDPOINTS.TICKETS.LIST, {
    params: queryParams,
    token,
  });

  // Normalize response shape in case backend returns array directly or object
  if (Array.isArray(response)) {
    return {
      total: response.length,
      page: Number(queryParams.page),
      pageSize: Number(queryParams.pageSize),
      items: response,
    };
  }

  return {
    total: response?.total ?? 0,
    page: response?.page ?? Number(queryParams.page),
    pageSize: response?.pageSize ?? Number(queryParams.pageSize),
    items: response?.items ?? [],
  };
}

/** Counts over every ticket the user can see, not just one page. */
export async function getTicketStats(token?: string | null): Promise<TicketStats> {
  return api.get<TicketStats>(API_ENDPOINTS.TICKETS.STATS, { token });
}

export async function getTicketById(
  id: number | string,
  token?: string | null,
): Promise<TicketDetail> {
  return api.get<TicketDetail>(API_ENDPOINTS.TICKETS.DETAIL(id), { token });
}

export async function createTicket(
  formData: FormData,
  token?: string | null,
): Promise<{ ticketId?: number; success: boolean }> {
  return api.postForm<{ ticketId?: number; success: boolean }>(API_ENDPOINTS.TICKETS.CREATE, formData, { token });
}

export async function replyToTicket(
  ticketId: number | string,
  formData: FormData,
  token?: string | null,
): Promise<{ success: boolean; replyId?: number }> {
  return api.postForm(API_ENDPOINTS.TICKETS.REPLY(ticketId), formData, { token });
}

export async function closeTicket(
  ticketId: number | string,
  token?: string | null,
): Promise<{ success: boolean }> {
  await api.post<unknown>(API_ENDPOINTS.TICKETS.CLOSE(ticketId), undefined, { token });
  return { success: true };
}

export async function changeTicketStatus(
  ticketId: number | string,
  status: string,
  token?: string | null,
): Promise<{ success: boolean }> {
  await api.post<unknown>(API_ENDPOINTS.TICKETS.CHANGE_STATUS(ticketId), { status }, { token });
  return { success: true };
}
