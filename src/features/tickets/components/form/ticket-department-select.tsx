"use client";

import {
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@darkalpha/nova-ui";

import { TICKET_DEPARTMENTS } from "@/constants/departments";

export function TicketDepartmentSelect({ disabled = false }: { disabled?: boolean }) {
  return (
    <FormField id="DepartmentSelectList" label="واحد گیرنده" required disabled={disabled}>
      <Select name="DepartmentSelectList" required disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder="--- انتخاب واحد گیرنده ---" />
        </SelectTrigger>
        <SelectContent>
          {TICKET_DEPARTMENTS.map((department) => (
            <SelectItem key={department.value} value={department.value}>
              {department.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}
