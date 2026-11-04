"use client";

import { Button, Sheet, SheetContent, SheetHeader, SheetTitle } from "@darkalpha/nova-ui";
import { Info } from "lucide-react";
import { useState } from "react";

import { TicketInfoPanel } from "@/features/tickets/components/chat/ticket-info-panel";
import type { TicketDetail } from "@/types/ticket";

interface MobileTicketInfoButtonProps {
  ticket: TicketDetail;
  showChangeStatus: boolean;
  showClose: boolean;
  showRating: boolean;
}

/** Below lg the info panel lives in a bottom sheet instead of the side column. */
export function MobileTicketInfoButton({
  ticket,
  showChangeStatus,
  showClose,
  showRating,
}: MobileTicketInfoButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="lg:hidden"
        title="مشاهده مشخصات تیکت"
        startIcon={<Info className="text-primary-text size-3.5" />}
      >
        <span className="hidden sm:inline">مشخصات</span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" closeLabel="بستن" className="max-h-[85dvh] p-0">
          <SheetHeader className="border-border border-b p-4">
            <SheetTitle className="text-sm font-bold">
              مشخصات و جزئیات تیکت #{ticket.ticketId}
            </SheetTitle>
          </SheetHeader>

          <div className="max-h-[75dvh] overflow-y-auto">
            <TicketInfoPanel
              ticket={ticket}
              showChangeStatus={showChangeStatus}
              showClose={showClose}
              showRating={showRating}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
