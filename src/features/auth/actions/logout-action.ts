"use server";

import { logoutApi } from "@/services/auth-service";

/** Clears the session cookies. Call signOut() from the UI, which also clears browser data. */
export async function logoutAction(): Promise<void> {
  await logoutApi();
}
