import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { subscribeToTicketEvents } from "@/lib/realtime/ticket-hub";
import { REFRESH_DELAY_MS, watchTickets } from "@/lib/realtime/watch-tickets";

vi.mock("@/lib/realtime/ticket-hub", () => ({ subscribeToTicketEvents: vi.fn() }));

const unsubscribe = vi.fn();
const refresh = vi.fn();
let page: EventTarget & { hidden: boolean };
let ticketChanges: (ticketId?: number) => void;
let status: (status: "connecting" | "connected" | "reconnecting" | "disconnected") => void;
let stop: () => void;

function setHidden(hidden: boolean) {
  page.hidden = hidden;
  page.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.useFakeTimers();
  refresh.mockClear();
  page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", page);
  vi.mocked(subscribeToTicketEvents).mockImplementation((onEvent, onStatus) => {
    ticketChanges = (ticketId = 1) => onEvent({ ticketId } as Parameters<typeof onEvent>[0]);
    status = onStatus!;
    return unsubscribe;
  });
  stop = watchTickets(refresh);
});

afterEach(() => {
  stop();
  vi.useRealTimers();
});

it("refreshes once for changes that arrive together", () => {
  ticketChanges();
  ticketChanges();
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).toHaveBeenCalledTimes(1);

  ticketChanges();
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).toHaveBeenCalledTimes(2);
});

it("can watch a single ticket", () => {
  stop();
  stop = watchTickets(refresh, 7);
  ticketChanges(8);
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).not.toHaveBeenCalled();

  ticketChanges(7);
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("waits until a hidden tab is shown again", () => {
  setHidden(true);
  ticketChanges();
  vi.advanceTimersByTime(REFRESH_DELAY_MS * 10);
  expect(refresh).not.toHaveBeenCalled();

  setHidden(false);
  setHidden(true);
  setHidden(false);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("refreshes when a lost connection returns, but not on the first connection", () => {
  status("connecting");
  status("connected");
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).not.toHaveBeenCalled();

  status("reconnecting");
  status("connected");
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("stops after leaving the page", () => {
  ticketChanges();
  stop();
  vi.advanceTimersByTime(REFRESH_DELAY_MS);
  expect(refresh).not.toHaveBeenCalled();
  expect(unsubscribe).toHaveBeenCalled();
});
