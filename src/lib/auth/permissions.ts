import { isClosedStatus } from "@/lib/constants/ticket-status";
import type { TicketDetail, TicketSummary, User } from "@/types/ticket";

/** The backend grants support-agent rights by this role id alone. */
export const RESPONDER_ROLE_ID = 1;

/**
 * Centralized role and authorization helpers.
 * Never scatter raw checks like `user.roleTypeId === 1` throughout the UI.
 */

export function isResponder(user: User | null | undefined): boolean {
  return user?.roleId === RESPONDER_ROLE_ID;
}

export function isTicketIssuer(user: User | null | undefined): boolean {
  return Boolean(user) && !isResponder(user);
}

export function canRespondToTicket(
  user: User | null | undefined,
  ticket?: TicketSummary | TicketDetail | null,
): boolean {
  if (!user) return false;
  if (ticket && isClosedStatus(ticket.ticketStatus)) {
    return false;
  }
  return true;
}

export function canCloseTicket(
  user: User | null | undefined,
  ticket?: TicketSummary | TicketDetail | null,
): boolean {
  if (!user) return false;
  if (!ticket) return false;
  if (isClosedStatus(ticket.ticketStatus)) return false;
  // Responders can always close, issuers can close their own active tickets
  return isResponder(user) || isTicketIssuer(user);
}

export function canChangeTicketStatus(user: User | null | undefined): boolean {
  return isResponder(user);
}

export function canRateTicket(
  user: User | null | undefined,
  ticket: TicketSummary | TicketDetail | null | undefined,
): boolean {
  if (!user || !ticket) return false;
  // Only the user who opened the ticket can rate it
  if (!isTicketIssuer(user) || ticket.accountId !== user.accountId) return false;
  // Ticket must be closed
  if (!isClosedStatus(ticket.ticketStatus)) return false;
  // If already rated, cannot submit a new rating
  if (ticket.ticketRate?.rate != null && ticket.ticketRate.rate > 0) return false;
  return true;
}
