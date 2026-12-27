"use client";

import { type HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

import type { NotificationType } from "@/features/notifications/types/notification";
import type { TicketReply } from "@/types/ticket";

export type HubStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

export interface TicketEvent {
  type: NotificationType;
  ticketId: number;
  message: string;
  actorId: number;
  actorName: string;
}

export type LiveReply = TicketReply & { ticketId: number };

interface TicketRoom {
  ticketId: number;
  /** Called with the full history after each (re)connect, then with every new reply. */
  onReplies: (replies: TicketReply[]) => void;
}

const MAX_RETRY_DELAY_MS = 30_000;
const retryDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS);

/**
 * One SignalR connection per tab, shared by notifications and the open ticket.
 * It goes through this app's own /ticketHub, so the httpOnly session cookie
 * authenticates it and the token never reaches page scripts.
 */
let connection: HubConnection | null = null;
let users = 0;
let status: HubStatus = "disconnected";

const statusListeners = new Set<(status: HubStatus) => void>();
const eventListeners = new Set<(event: TicketEvent) => void>();
const rooms = new Set<TicketRoom>();

function setStatus(next: HubStatus) {
  status = next;
  for (const listener of statusListeners) listener(next);
}

async function joinRoom(hub: HubConnection, room: TicketRoom) {
  try {
    const replies = await hub.invoke<LiveReply[]>("JoinTicketGroup", room.ticketId);
    if (rooms.has(room)) room.onReplies(replies);
  } catch (error) {
    if (hub === connection) console.warn("[TicketHub] Could not join ticket:", error);
  }
}

function handleConnected(hub: HubConnection) {
  setStatus("connected");
  for (const room of rooms) void joinRoom(hub, room);
}

async function start(hub: HubConnection) {
  for (let attempt = 0; hub === connection; attempt++) {
    try {
      await hub.start();
      if (hub === connection) handleConnected(hub);
      else await hub.stop();
      return;
    } catch {
      if (hub !== connection) return;
      setStatus("disconnected");
      await new Promise((resolve) => setTimeout(resolve, retryDelay(attempt)));
    }
  }
}

function open() {
  const hub = new HubConnectionBuilder()
    .withUrl("/ticketHub")
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: ({ previousRetryCount }) => retryDelay(previousRetryCount),
    })
    .configureLogging(LogLevel.None)
    .build();

  hub.on("TicketNotification", (event: TicketEvent) => {
    for (const listener of eventListeners) listener(event);
  });
  hub.on("ReceiveTicketReply", (reply: LiveReply) => {
    for (const room of rooms) if (room.ticketId === reply.ticketId) room.onReplies([reply]);
  });
  hub.onreconnecting(() => hub === connection && setStatus("reconnecting"));
  hub.onreconnected(() => hub === connection && handleConnected(hub));
  // Automatic reconnect gives up when the server closes the connection, as it does when the
  // account changes. Keep trying, so live updates return once the user signs in again.
  hub.onclose(() => {
    if (hub !== connection) return;
    setStatus("disconnected");
    void start(hub);
  });

  connection = hub;
  setStatus("connecting");
  void start(hub);
}

/** Keeps the connection open until the returned function is called. */
function acquire(): () => void {
  users += 1;
  if (users === 1) open();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    users -= 1;
    if (users > 0) return;
    const hub = connection;
    connection = null;
    status = "disconnected";
    void hub?.stop().catch(() => {});
  };
}

/** Events for every ticket the signed-in user may see. */
export function subscribeToTicketEvents(
  onEvent: (event: TicketEvent) => void,
  onStatus?: (status: HubStatus) => void,
): () => void {
  eventListeners.add(onEvent);
  if (onStatus) statusListeners.add(onStatus);
  const release = acquire();
  return () => {
    eventListeners.delete(onEvent);
    if (onStatus) statusListeners.delete(onStatus);
    release();
  };
}

/** Live replies of one ticket. */
export function subscribeToTicket(
  ticketId: number,
  onReplies: TicketRoom["onReplies"],
  onStatus: (status: HubStatus) => void,
): () => void {
  const room: TicketRoom = { ticketId, onReplies };
  rooms.add(room);
  statusListeners.add(onStatus);
  const release = acquire();
  onStatus(status);
  if (connection && status === "connected") void joinRoom(connection, room);

  return () => {
    rooms.delete(room);
    statusListeners.delete(onStatus);
    if (connection && status === "connected") {
      connection.invoke("LeaveTicketGroup", ticketId).catch(() => {});
    }
    release();
  };
}
