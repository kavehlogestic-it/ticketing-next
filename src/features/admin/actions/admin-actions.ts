"use server";

import { revalidatePath, updateTag } from "next/cache";

import { CACHE_TAGS } from "@/cache/tags";
import { ApiError } from "@/lib/api/types";
import { getAccessToken } from "@/lib/auth/token-store";
import { createAccount, deleteAccount, updateAccount } from "@/services/account-service";
import {
  createTicketGroup,
  deleteTicketGroup,
  updateTicketGroup,
} from "@/services/group-service";
import type { SaveAccountPayload } from "@/types/ticket";

export interface AdminResult {
  success: boolean;
  error?: string;
}

/** The backend checks that the caller is a support agent and validates every value. */
async function run(change: (token: string | null) => Promise<unknown>): Promise<AdminResult> {
  try {
    await change(await getAccessToken());
    return { success: true };
  } catch (error) {
    if (error instanceof ApiError) return { success: false, error: error.message };
    throw error;
  }
}

/** Creates an account, or updates it when id is given. */
export async function saveAccountAction(
  id: number | null,
  formData: FormData,
): Promise<AdminResult> {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const payload: SaveAccountPayload = {
    username: text("username"),
    password: String(formData.get("password") ?? ""),
    fullName: text("fullName"),
    phoneNumber: text("phoneNumber"),
    roleId: Number(text("roleId")),
    departmentId: Number(text("departmentId")),
    userGroupId: Number(text("userGroupId")),
  };
  const result = await run((token) =>
    id === null ? createAccount(payload, token) : updateAccount(id, payload, token),
  );
  if (result.success) revalidatePath("/[locale]/accounts", "page");
  return result;
}

export async function deleteAccountAction(id: number): Promise<AdminResult> {
  const result = await run((token) => deleteAccount(id, token));
  if (result.success) revalidatePath("/[locale]/accounts", "page");
  return result;
}

/** Creates a ticket category, or renames it when id is given. */
export async function saveTicketGroupAction(
  id: number | null,
  formData: FormData,
): Promise<AdminResult> {
  const title = String(formData.get("title") ?? "").trim();
  const result = await run((token) =>
    id === null ? createTicketGroup(title, token) : updateTicketGroup(id, title, token),
  );
  if (result.success) updateTag(CACHE_TAGS.TICKET_GROUPS);
  return result;
}

export async function deleteTicketGroupAction(id: number): Promise<AdminResult> {
  const result = await run((token) => deleteTicketGroup(id, token));
  if (result.success) updateTag(CACHE_TAGS.TICKET_GROUPS);
  return result;
}
