import { Badge, IconButton } from "@darkalpha/nova-ui";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import TicketDetailLoading from "@/app/[locale]/tickets/[id]/loading";
import { ChangeStatusDialog } from "@/features/tickets/components/change-status-dialog";
import { MobileTicketInfoButton } from "@/features/tickets/components/chat/mobile-ticket-info-button";
import { TicketChatThread } from "@/features/tickets/components/chat/ticket-chat-thread";
import { TicketInfoPanel } from "@/features/tickets/components/chat/ticket-info-panel";
import { CloseTicketDialog } from "@/features/tickets/components/close-ticket-dialog";
import { LiveRefresh } from "@/features/tickets/components/live-refresh";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { Link, redirect } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/types";
import {
  canChangeTicketStatus,
  canCloseTicket,
  canRateTicket,
  canRespondToTicket,
} from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { getTicketById } from "@/services/ticket-service";
import type { TicketDetail } from "@/types/ticket";

interface TicketDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function TicketDetailContent({ params }: TicketDetailPageProps) {
  await connection();
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
    return null;
  }

  const { id } = await params;
  const ticketId = parseInt(id, 10);
  if (isNaN(ticketId)) {
    notFound();
  }

  let ticket: TicketDetail;
  try {
    ticket = await getTicketById(ticketId, token);
  } catch (error) {
    // Missing, or not this user's ticket. Anything else is shown as an error, not "not found".
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) notFound();
    throw error;
  }

  const showChangeStatus = canChangeTicketStatus(user);
  const showClose = canCloseTicket(user, ticket);
  const showRating = canRateTicket(user, ticket);
  const canReply = canRespondToTicket(user, ticket);

  return (
    <div className="bg-background flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <LiveRefresh ticketId={ticket.ticketId} />
      {/* Pinned Sticky Ticket Header */}
      <header className="border-border bg-surface relative z-10 shrink-0 border-b px-4 py-3 shadow-xs sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {/* Back button */}
            <IconButton asChild variant="ghost" size="sm" aria-label="بازگشت به لیست تیکت‌ها">
              <Link href="/tickets">
                <ArrowRight className="size-4 ltr:rotate-180" />
              </Link>
            </IconButton>

            {/* Subject and ID */}
            <div className="flex flex-col truncate">
              <div className="flex items-center gap-2">
                <Badge variant="outline" size="sm" className="shrink-0 font-mono font-bold">
                  #{ticket.ticketId}
                </Badge>
                <TicketStatusBadge status={ticket.ticketStatus} size="sm" />
                {ticket.ticketGroupTitle ? (
                  <Badge variant="secondary" size="sm" className="hidden sm:inline-flex">
                    {ticket.ticketGroupTitle}
                  </Badge>
                ) : null}
              </div>
              <h1
                className="text-foreground mt-0.5 truncate text-sm font-bold sm:text-base"
                title={ticket.ticketSubject}
              >
                {ticket.ticketSubject}
              </h1>
            </div>
          </div>

          {/* Quick Header Actions (Visible on Mobile / Tablet) */}
          <div className="flex shrink-0 items-center gap-1.5 self-end sm:gap-2 sm:self-center">
            <MobileTicketInfoButton
              ticket={ticket}
              showChangeStatus={showChangeStatus}
              showClose={showClose}
              showRating={showRating}
            />
            {showChangeStatus && (
              <div className="lg:hidden">
                <ChangeStatusDialog
                  ticketId={ticket.ticketId}
                  currentStatus={ticket.ticketStatus}
                />
              </div>
            )}
            {showClose && (
              <div className="lg:hidden">
                <CloseTicketDialog ticketId={ticket.ticketId} />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Ticket Workspace: Left Chat Column + Full-Height Right Info Panel */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Column: Live Chat Conversation Thread + Bottom Composer */}
        <TicketChatThread
          ticket={ticket}
          currentUserAccountId={user.accountId}
          currentUserFullName={user.fullName || user.username}
          currentUserRoleId={user.roleId}
          canReply={canReply}
        />

        {/* Right Column: Desktop Full-Height Sticky Ticket Information & Actions Panel */}
        <aside className="border-border bg-surface hidden h-full min-h-0 w-80 shrink-0 flex-col border-s lg:flex lg:w-96">
          <TicketInfoPanel
            ticket={ticket}
            showChangeStatus={showChangeStatus}
            showClose={showClose}
            showRating={showRating}
          />
        </aside>
      </div>
    </div>
  );
}

export default function TicketDetailPage({ params }: TicketDetailPageProps) {
  return (
    <Suspense fallback={<TicketDetailLoading />}>
      <TicketDetailContent params={params} />
    </Suspense>
  );
}
