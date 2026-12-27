import { Badge } from "@darkalpha/nova-ui";
import { Star } from "lucide-react";

/** The requester's satisfaction score, shown next to a ticket's status. */
export function TicketRateBadge({ rate }: { rate: number | null | undefined }) {
  if (rate == null || rate <= 0) return null;

  return (
    <Badge variant="warning" size="sm" title={`امتیاز: ${rate} از ۵`} className="gap-1 font-mono">
      <Star className="size-3 fill-current" aria-hidden />
      {rate}
    </Badge>
  );
}
