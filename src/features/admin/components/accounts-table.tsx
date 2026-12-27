"use client";

import { Badge, KavehTable, type KavehTableColumn } from "@darkalpha/nova-ui";

import { EmptyState } from "@/components/common/empty-state";
import {
  DeleteAccountDialog,
  SaveAccountDialog,
} from "@/features/admin/components/account-dialogs";
import { RESPONDER_ROLE_ID } from "@/lib/auth/permissions";
import type { Account, AccountOptions } from "@/types/ticket";

interface AccountsTableProps {
  accounts: Account[];
  options: AccountOptions;
  currentAccountId: number;
}

export function AccountsTable({ accounts, options, currentAccountId }: AccountsTableProps) {
  const columns: KavehTableColumn<Account>[] = [
    {
      key: "username",
      header: "نام کاربری",
      render: (a) => <span className="font-medium">{a.username}</span>,
    },
    { key: "fullName", header: "نام", render: (a) => a.fullName || "—" },
    {
      key: "roleName",
      header: "نقش",
      render: (a) => (
        <Badge size="sm" variant={a.roleId === RESPONDER_ROLE_ID ? "primary" : "neutral"}>
          {a.roleName || "—"}
        </Badge>
      ),
    },
    { key: "departmentTitle", header: "دپارتمان", render: (a) => a.departmentTitle || "—" },
    { key: "userGroupTitle", header: "گروه کاربری", render: (a) => a.userGroupTitle || "—" },
    {
      key: "phoneNumber",
      header: "موبایل",
      render: (a) => (
        <span dir="ltr" className="font-mono text-xs">
          {a.phoneNumber || "—"}
        </span>
      ),
    },
    {
      key: "accountId",
      header: "عملیات",
      render: (a) => (
        <div className="flex items-center gap-1">
          <SaveAccountDialog account={a} options={options} />
          {a.accountId !== currentAccountId ? <DeleteAccountDialog account={a} /> : null}
        </div>
      ),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <KavehTable
        variant="band"
        density="comfortable"
        columns={columns}
        rows={accounts}
        rowKey={(a) => String(a.accountId)}
        count={null}
        empty={<EmptyState title="حسابی وجود ندارد." />}
      />
    </div>
  );
}
