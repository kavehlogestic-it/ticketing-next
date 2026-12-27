import { expect, it, vi } from "vitest";

import { subscribeToTicketEvents } from "@/lib/realtime/ticket-hub";

const hub = vi.hoisted(() => ({
  start: vi.fn(async () => {}),
  stop: vi.fn(async () => {}),
  on: vi.fn(),
  onreconnecting: vi.fn(),
  onreconnected: vi.fn(),
  onclose: vi.fn<(callback: () => void) => void>(),
}));

vi.mock("@microsoft/signalr", () => ({
  LogLevel: { None: 6 },
  HubConnectionBuilder: class {
    withUrl = () => this;
    withAutomaticReconnect = () => this;
    configureLogging = () => this;
    build = () => hub;
  },
}));

it("connects again when the server closes the connection, but not after leaving", async () => {
  const leave = subscribeToTicketEvents(() => {});
  await vi.waitFor(() => expect(hub.start).toHaveBeenCalledTimes(1));

  const serverCloses = hub.onclose.mock.calls[0]![0];
  serverCloses();
  await vi.waitFor(() => expect(hub.start).toHaveBeenCalledTimes(2));

  leave();
  serverCloses();
  expect(hub.stop).toHaveBeenCalled();
  expect(hub.start).toHaveBeenCalledTimes(2);
});
