/** Departments a ticket can be sent to; values are what POST /api/tickets expects. */
export const TICKET_DEPARTMENTS = [
  { value: "softwareDepartment", label: "نرم‌افزار" },
  { value: "hardwareDepartment", label: "سخت‌افزار" },
] as const;
