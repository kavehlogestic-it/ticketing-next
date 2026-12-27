import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/lib/api/types";
import { getCurrentUser, getCurrentUserOrNull } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { getMeApi } from "@/services/auth-service";

vi.mock("@/lib/auth/token-store", () => ({ getAccessToken: vi.fn() }));
vi.mock("@/services/auth-service", () => ({ getMeApi: vi.fn() }));

const user = { accountId: 3 } as Awaited<ReturnType<typeof getMeApi>>;

beforeEach(() => vi.mocked(getAccessToken).mockResolvedValue("token"));

describe("getCurrentUser", () => {
  it("returns the user the backend confirms for the token", async () => {
    vi.mocked(getMeApi).mockResolvedValue(user);
    await expect(getCurrentUser()).resolves.toBe(user);
    expect(getMeApi).toHaveBeenCalledWith("token");
  });

  it("is null without a token or with an expired one", async () => {
    vi.mocked(getMeApi).mockRejectedValue(new ApiError({ message: "", status: 401 }));
    await expect(getCurrentUser()).resolves.toBeNull();
    vi.mocked(getAccessToken).mockResolvedValue(null);
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("does not turn an outage into a logout", async () => {
    vi.mocked(getMeApi).mockRejectedValue(new ApiError({ message: "", status: 0 }));
    await expect(getCurrentUser()).rejects.toThrow(ApiError);
    await expect(getCurrentUserOrNull()).resolves.toBeNull();
  });
});
