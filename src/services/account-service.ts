import "server-only";

import { API_ENDPOINTS } from "@/constants/api-urls";
import { api } from "@/lib/api/client";
import type { Account, AccountOptions, SaveAccountPayload } from "@/types/ticket";

export async function getAccounts(token?: string | null): Promise<Account[]> {
  return api.get(API_ENDPOINTS.ACCOUNTS.LIST, { token });
}

export async function getAccountOptions(token?: string | null): Promise<AccountOptions> {
  return api.get(API_ENDPOINTS.ACCOUNTS.OPTIONS, { token });
}

export async function createAccount(
  payload: SaveAccountPayload,
  token?: string | null,
): Promise<Account> {
  return api.post(API_ENDPOINTS.ACCOUNTS.LIST, payload, { token });
}

export async function updateAccount(
  id: number,
  payload: SaveAccountPayload,
  token?: string | null,
): Promise<Account> {
  return api.put(API_ENDPOINTS.ACCOUNTS.DETAIL(id), payload, { token });
}

export async function deleteAccount(id: number, token?: string | null): Promise<void> {
  await api.delete(API_ENDPOINTS.ACCOUNTS.DETAIL(id), { token });
}
