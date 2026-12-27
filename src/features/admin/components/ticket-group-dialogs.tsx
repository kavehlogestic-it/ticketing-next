"use client";

import { Button, FormField, IconButton, Input } from "@darkalpha/nova-ui";
import { Pencil, Plus, Trash2 } from "lucide-react";

import {
  deleteTicketGroupAction,
  saveTicketGroupAction,
} from "@/features/admin/actions/admin-actions";
import { AdminFormDialog } from "@/features/admin/components/admin-form-dialog";
import type { TicketGroup } from "@/types/ticket";

/** Adds a ticket category, or renames the given one. */
export function SaveTicketGroupDialog({ group }: { group?: TicketGroup }) {
  return (
    <AdminFormDialog
      trigger={
        group ? (
          <IconButton variant="ghost" size="sm" aria-label={`ویرایش ${group.ticketGroupTitle}`}>
            <Pencil className="size-3.5" />
          </IconButton>
        ) : (
          <Button size="sm" startIcon={<Plus className="size-4" />}>
            دسته‌بندی جدید
          </Button>
        )
      }
      title={group ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}
      description="کاربران هنگام ثبت تیکت یکی از این دسته‌ها را انتخاب می‌کنند."
      submitLabel="ذخیره"
      action={saveTicketGroupAction.bind(null, group?.ticketGroupId ?? null)}
    >
      <FormField id="ticket-group-title" label="عنوان" required>
        <Input name="title" defaultValue={group?.ticketGroupTitle} />
      </FormField>
    </AdminFormDialog>
  );
}

export function DeleteTicketGroupDialog({ group }: { group: TicketGroup }) {
  return (
    <AdminFormDialog
      trigger={
        <IconButton
          variant="ghost"
          size="sm"
          className="text-danger-text"
          aria-label={`حذف ${group.ticketGroupTitle}`}
        >
          <Trash2 className="size-3.5" />
        </IconButton>
      }
      title="حذف دسته‌بندی"
      description={`دسته‌بندی «${group.ticketGroupTitle}» حذف شود؟ دسته‌ای که تیکت دارد قابل حذف نیست.`}
      submitLabel="حذف"
      danger
      action={() => deleteTicketGroupAction(group.ticketGroupId)}
    />
  );
}
