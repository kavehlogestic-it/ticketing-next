"use server";

import { revalidateTicket } from "@/cache";
import { TICKET_DEPARTMENTS } from "@/constants/departments";
import { ApiError } from "@/lib/api/types";
import { getAccessToken } from "@/lib/auth/token-store";
import { createTicket } from "@/services/ticket-service";
import { MAX_ATTACHMENT_SIZE } from "@/utils/attachment";

export interface ActionResult {
  success: boolean;
  error?: string;
  ticketId?: number;
}

export async function createTicketAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const subject = (formData.get("TicketSubject") as string)?.trim();
  const description = (formData.get("TicketDescription") as string)?.trim();
  const department = String(formData.get("DepartmentSelectList") ?? "");
  const groupIdStr = formData.get("TicketGroupId") as string;
  const groupId = parseInt(groupIdStr, 10);

  if (!subject) {
    return { success: false, error: "موضوع تیکت الزامی است (Subject is required)" };
  }
  if (!description) {
    return { success: false, error: "شرح تیکت الزامی است (Description is required)" };
  }
  if (!TICKET_DEPARTMENTS.some((d) => d.value === department)) {
    return { success: false, error: "انتخاب واحد گیرنده الزامی است" };
  }
  if (isNaN(groupId) || groupId <= 0) {
    return { success: false, error: "انتخاب گروه تیکت الزامی است (Ticket group is required)" };
  }

  try {
    const token = await getAccessToken();
    const payload = new FormData();
    payload.append("TicketGroupId", String(groupId));
    payload.append("TicketSubject", subject);
    payload.append("TicketDescription", description);

    payload.append("DepartmentSelectList", department);

    const attachment = formData.get("attachment") as File | null;
    if (attachment && attachment.size > 0) {
      if (attachment.size > MAX_ATTACHMENT_SIZE) {
        return {
          success: false,
          error: "حجم فایل پیوست نباید بیش از ۵ مگابایت باشد (حداکثر ۵ مگابایت)",
        };
      }
      payload.append("attachment", attachment);
    }

    const res = await createTicket(payload, token);
    revalidateTicket(res?.ticketId);

    return { success: true, ticketId: res?.ticketId };
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : "خطا در ثبت تیکت. لطفا دوباره تلاش کنید.";
    return { success: false, error: message };
  }
}
