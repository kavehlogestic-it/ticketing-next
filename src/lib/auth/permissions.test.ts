import { expect, it } from "vitest";

import { canRateTicket } from "@/lib/auth/permissions";
import type { TicketDetail, User } from "@/types/ticket";

const user = (accountId: number, roleId = 2) => ({ accountId, roleId }) as User;
const closed = { accountId: 3, ticketStatus: "بسته شده" } as TicketDetail;

it("lets only the user who opened a closed ticket rate it, once", () => {
  expect(canRateTicket(user(3), closed)).toBe(true);
  expect(canRateTicket(user(4), closed)).toBe(false);
  expect(canRateTicket(user(3, 1), closed)).toBe(false);
  expect(canRateTicket(user(3), { ...closed, ticketStatus: "در حال انجام" })).toBe(false);
  expect(canRateTicket(user(3), { ...closed, ticketRate: { rate: 4, description: null } })).toBe(false);
});
