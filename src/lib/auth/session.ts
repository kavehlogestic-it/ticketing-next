import "server-only";

import { cache } from "react";

import { ApiError } from "@/lib/api/types";
import { getAccessToken } from "@/lib/auth/token-store";
import { getMeApi } from "@/services/auth-service";
import type { User } from "@/types/ticket";

/**
 * The signed-in user, as confirmed by the backend for this request. Null when there is no
 * session or it has expired; throws when the backend can't be reached, so that an outage
 * shows an error instead of looking like a logout.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    return (await getMeApi(token)) ?? null;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404)) return null;
    throw error;
  }
});

/** For the page frame (header, layout), which must still render during an outage. */
export async function getCurrentUserOrNull(): Promise<User | null> {
  try {
    return await getCurrentUser();
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}
