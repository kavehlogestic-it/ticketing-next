"use client";

import {
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@darkalpha/nova-ui";

import type { TicketGroup } from "@/types/ticket";

interface TicketGroupSelectProps {
  ticketGroups: TicketGroup[];
  disabled?: boolean;
}

export function TicketGroupSelect({ ticketGroups, disabled = false }: TicketGroupSelectProps) {
  return (
    <FormField id="TicketGroupId" label="دسته‌بندی تیکت" required disabled={disabled}>
      <Select name="TicketGroupId" required disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder="--- انتخاب نوع تیکت ---" />
        </SelectTrigger>
        <SelectContent>
          {ticketGroups.map((group) => (
            <SelectItem key={group.ticketGroupId} value={String(group.ticketGroupId)}>
              {group.ticketGroupTitle}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}
