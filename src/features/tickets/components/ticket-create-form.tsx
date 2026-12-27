"use client";

import { Alert, Button, FormField, Input, Textarea } from "@darkalpha/nova-ui";
import { Send } from "lucide-react";
import { type FormEvent, useActionState, useEffect, useRef, useState } from "react";

import {
  type ActionResult,
  createTicketAction,
} from "@/features/tickets/actions/create-ticket-action";
import { TicketDepartmentSelect } from "@/features/tickets/components/form/ticket-department-select";
import { TicketFilePicker } from "@/features/tickets/components/form/ticket-file-picker";
import { TicketGroupSelect } from "@/features/tickets/components/form/ticket-group-select";
import { useRouter } from "@/i18n/navigation";
import type { TicketGroup, UserGroup } from "@/types/ticket";

interface TicketCreateFormProps {
  ticketGroups: TicketGroup[];
  userGroups?: UserGroup[];
}

const initialState: ActionResult = { success: false };

export function TicketCreateForm({ ticketGroups }: TicketCreateFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createTicketAction, initialState);
  const [hasFileError, setHasFileError] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (state.success) {
      const timer = setTimeout(() => {
        router.push("/tickets");
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      isSubmittingRef.current = false;
    }
  }, [state.success, state.error, router]);

  const isLocked = isPending || state.success;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (isSubmittingRef.current || isLocked || hasFileError) {
      e.preventDefault();
      return;
    }
    isSubmittingRef.current = true;
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-6">
      <TicketDepartmentSelect disabled={isLocked} />
      <TicketGroupSelect ticketGroups={ticketGroups} disabled={isLocked} />

      <FormField id="TicketSubject" label="موضوع تیکت" required disabled={isLocked}>
        <Input name="TicketSubject" type="text" placeholder="عنوان خلاصه مشکل یا درخواست..." />
      </FormField>

      <FormField id="TicketDescription" label="شرح کامل تیکت" required disabled={isLocked}>
        <Textarea
          name="TicketDescription"
          rows={6}
          autoResize
          placeholder="شرح دقیق مشکل، مراحل بروز خطا، و توضیحات تکمیلی..."
        />
      </FormField>

      <TicketFilePicker disabled={isLocked} onErrorChange={setHasFileError} />

      {state.error ? (
        <Alert variant="danger" className="animate-nv-shake">
          {state.error}
        </Alert>
      ) : null}

      {state.success ? (
        <Alert variant="success" className="animate-nv-bounce-in">
          تیکت با موفقیت ثبت شد! در حال انتقال به لیست تیکت‌ها...
        </Alert>
      ) : null}

      <div className="border-border flex items-center justify-end gap-3 border-t pt-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLocked}>
          انصراف
        </Button>

        <Button
          type="submit"
          ripple
          loading={isLocked}
          loadingText={state.success ? "تیکت ثبت شد..." : "در حال ثبت تیکت..."}
          startIcon={<Send className="size-4" />}
        >
          ثبت نهایی تیکت
        </Button>
      </div>
    </form>
  );
}
