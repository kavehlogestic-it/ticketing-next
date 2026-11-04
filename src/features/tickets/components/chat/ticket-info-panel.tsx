"use client";

import { Tideband } from "@darkalpha/nova-ui";

import { ChangeStatusDialog } from "@/features/tickets/components/change-status-dialog";
import { TicketMetaDetails } from "@/features/tickets/components/chat/ticket-meta-details";
import { TicketParticipants } from "@/features/tickets/components/chat/ticket-participants";
import { CloseTicketDialog } from "@/features/tickets/components/close-ticket-dialog";
import { TicketRating } from "@/features/tickets/components/ticket-rating";
import type { TicketDetail } from "@/types/ticket";

interface TicketInfoPanelProps {
  ticket: TicketDetail;
  showChangeStatus: boolean;
  showClose: boolean;
  showRating: boolean;
}

export function TicketInfoPanel({
  ticket,
  showChangeStatus,
  showClose,
  showRating,
}: TicketInfoPanelProps) {
  const hasExistingRating = ticket.ticketRate?.rate != null && ticket.ticketRate.rate > 0;

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-y-auto">
      <div className="space-y-6 p-5">
        {/* Actions bar if permitted */}
        {(showChangeStatus || showClose) && (
          <div className="space-y-2">
            <Tideband size="sm">عملیات تیکت</Tideband>
            <div className="flex flex-wrap items-center gap-2">
              {showChangeStatus && (
                <ChangeStatusDialog
                  ticketId={ticket.ticketId}
                  currentStatus={ticket.ticketStatus}
                />
              )}
              {showClose && <CloseTicketDialog ticketId={ticket.ticketId} />}
            </div>
          </div>
        )}

        {/* Rating card if eligible to rate OR if existing rating exists */}
        {(showRating || hasExistingRating) && (
          <div className="border-border border-t pt-4">
            <TicketRating
              ticketId={ticket.ticketId}
              existingRating={ticket.ticketRate?.rate ?? null}
              existingDescription={ticket.ticketRate?.description ?? null}
              readOnly={!showRating && hasExistingRating}
            />
          </div>
        )}

        {/* Ticket Details Info */}

        <TicketMetaDetails ticket={ticket} />

        {/* Participants */}

        <TicketParticipants issuerName={ticket.accountFullName} />
      </div>
    </div>
  );
}
