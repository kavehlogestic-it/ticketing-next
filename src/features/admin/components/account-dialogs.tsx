"use client";

import {
  Button,
  FormField,
  IconButton,
  Input,
  PasswordInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@darkalpha/nova-ui";
import { Pencil, Trash2, UserPlus } from "lucide-react";

import { deleteAccountAction, saveAccountAction } from "@/features/admin/actions/admin-actions";
import { AdminFormDialog } from "@/features/admin/components/admin-form-dialog";
import type { Account, AccountOptions } from "@/types/ticket";

interface ChoiceProps {
  name: string;
  label: string;
  value?: number;
  options: { id: number; title: string }[];
}

function Choice({ name, label, value, options }: ChoiceProps) {
  return (
    <FormField id={`account-${name}`} label={label} required>
      <Select name={name} required defaultValue={value ? String(value) : undefined}>
        <SelectTrigger>
          <SelectValue placeholder="انتخاب کنید" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={String(option.id)}>
              {option.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

/** Creates an account, or edits the given one. */
export function SaveAccountDialog({
  account,
  options,
}: {
  account?: Account;
  options: AccountOptions;
}) {
  return (
    <AdminFormDialog
      trigger={
        account ? (
          <IconButton variant="ghost" size="sm" aria-label={`ویرایش ${account.username}`}>
            <Pencil className="size-3.5" />
          </IconButton>
        ) : (
          <Button startIcon={<UserPlus className="size-4" />}>حساب جدید</Button>
        )
      }
      title={account ? `ویرایش ${account.username}` : "حساب کاربری جدید"}
      description={
        account
          ? "با تغییر نقش، دپارتمان یا گروه، کاربر باید دوباره وارد شود."
          : "رمز عبور باید حداقل ۸ نویسه باشد."
      }
      submitLabel="ذخیره"
      action={saveAccountAction.bind(null, account?.accountId ?? null)}
    >
      <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto p-1 sm:grid-cols-2">
        <FormField id="account-username" label="نام کاربری" required>
          <Input name="username" defaultValue={account?.username} autoComplete="off" />
        </FormField>
        <FormField
          id="account-password"
          label={account ? "رمز عبور جدید" : "رمز عبور"}
          required={!account}
          description={account ? "برای حفظ رمز فعلی خالی بگذارید" : undefined}
        >
          <PasswordInput
            name="password"
            autoComplete="new-password"
            showLabel="نمایش رمز"
            hideLabel="پنهان کردن رمز"
          />
        </FormField>
        <FormField id="account-fullName" label="نام و نام خانوادگی">
          <Input name="fullName" defaultValue={account?.fullName ?? ""} />
        </FormField>
        <FormField id="account-phoneNumber" label="شماره موبایل">
          <Input
            name="phoneNumber"
            type="tel"
            dir="ltr"
            defaultValue={account?.phoneNumber ?? ""}
          />
        </FormField>
        <Choice
          name="roleId"
          label="نقش"
          value={account?.roleId}
          options={options.roles.map((r) => ({ id: r.roleId, title: r.roleName }))}
        />
        <Choice
          name="departmentId"
          label="دپارتمان"
          value={account?.departmentId}
          options={options.departments.map((d) => ({
            id: d.departmentId,
            title: d.departmentTitle,
          }))}
        />
        <Choice
          name="userGroupId"
          label="گروه کاربری"
          value={account?.userGroupId}
          options={options.userGroups.map((g) => ({ id: g.userGroupId, title: g.userGroupTitle }))}
        />
      </div>
    </AdminFormDialog>
  );
}

export function DeleteAccountDialog({ account }: { account: Account }) {
  return (
    <AdminFormDialog
      trigger={
        <IconButton
          variant="ghost"
          size="sm"
          className="text-danger-text"
          aria-label={`حذف ${account.username}`}
        >
          <Trash2 className="size-3.5" />
        </IconButton>
      }
      title="حذف حساب کاربری"
      description={`حساب «${account.username}» حذف شود؟ حسابی که تیکت یا پاسخ دارد قابل حذف نیست.`}
      submitLabel="حذف"
      danger
      action={() => deleteAccountAction(account.accountId)}
    />
  );
}
