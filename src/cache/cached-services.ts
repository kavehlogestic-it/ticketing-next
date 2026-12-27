import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/cache/tags";
import {
  getTicketById as fetchTicketById,
  getTicketGroups as fetchTicketGroups,
  getUserGroups as fetchUserGroups,
} from "@/services";
import type { TicketDetail, TicketGroup, UserGroup } from "@/types/ticket";

/**
 * Data-level caching for ticket groups using Cache Components
 */
export async function getCachedTicketGroups(token?: string | null): Promise<TicketGroup[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.TICKET_GROUPS);
  return fetchTicketGroups(token);
}

/**
 * Data-level caching for user groups using Cache Components
 */
export async function getCachedUserGroups(token?: string | null): Promise<UserGroup[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.USER_GROUPS);
  return fetchUserGroups(token);
}

/**
 * Direct non-cached fetch for ticket detail (caching disabled)
 */
export async function getCachedTicketById(id: number | string, token?: string | null): Promise<TicketDetail> {
  return fetchTicketById(id, token);
}
