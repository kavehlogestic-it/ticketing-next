import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api/client";

vi.mock("@/lib/auth/token-store", () => ({ getAccessToken: async () => "cookie-token" }));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  // Skip the retry back-off.
  vi.spyOn(globalThis, "setTimeout").mockImplementation(((run: () => void, ms?: number) => {
    if (ms !== 15_000) queueMicrotask(run);
    return 0;
  }) as never);
});

describe("api client", () => {
  it("never repeats a write, which could create a ticket twice", async () => {
    fetchMock.mockRejectedValue(new TypeError("network"));
    await expect(api.postForm("/x", new FormData())).rejects.toMatchObject({ status: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fetchMock.mockResolvedValue(new Response("", { status: 503 }));
    await expect(api.put("/x", {})).rejects.toMatchObject({ status: 503 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries a read once", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("network")).mockResolvedValue(Response.json({ ok: 1 }));
    await expect(api.get("/x")).resolves.toEqual({ ok: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("passes on the backend's message and hides raw error pages", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ message: "بسته شده" }, { status: 409 }));
    await expect(api.post("/x")).rejects.toMatchObject({ status: 409, message: "بسته شده" });

    fetchMock.mockResolvedValueOnce(new Response("<html>stack</html>", { status: 500 }));
    await expect(api.post("/x")).rejects.toThrow(/^خطای سرور/);
  });
});
