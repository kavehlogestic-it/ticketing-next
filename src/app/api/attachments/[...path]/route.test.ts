import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/attachments/[...path]/route";
import { getAccessToken } from "@/lib/auth/token-store";

vi.mock("@/lib/auth/token-store", () => ({ getAccessToken: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();
const get = (...path: string[]) =>
  GET(new NextRequest("http://localhost/api/attachments/x"), { params: Promise.resolve({ path }) });

beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(new Response("data", { headers: { "content-type": "image/png" } }));
  vi.stubGlobal("fetch", fetchMock);
  vi.mocked(getAccessToken).mockResolvedValue("token");
});

describe("attachment proxy", () => {
  it.each([["..%2Fhangfire"], ["..%5Cx"], ["%2e%2e"], ["%252e%252e%252fx"], [".."], ["%"], ["a", "b.png"]])(
    "refuses %s",
    async (...path) => {
      expect((await get(...path)).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("needs a session", async () => {
    vi.mocked(getAccessToken).mockResolvedValue(null);
    expect((await get("a.png")).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches the file with the user's token", async () => {
    const response = await get("a.png");
    expect(response.status).toBe(200);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toMatch(/\/ticketAttachments\/a\.png$/);
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer token");
  });
});
