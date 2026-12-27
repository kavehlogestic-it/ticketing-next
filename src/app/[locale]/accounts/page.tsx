import { KavehPageHeader } from "@darkalpha/nova-ui";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import AccountsLoading from "@/app/[locale]/accounts/loading";
import { AppFooter } from "@/components/layout/app-footer";
import { SaveAccountDialog } from "@/features/admin/components/account-dialogs";
import { AccountsTable } from "@/features/admin/components/accounts-table";
import { redirect } from "@/i18n/navigation";
import { isResponder } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { getAccountOptions, getAccounts } from "@/services/account-service";

async function AccountsContent() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
    return null;
  }
  if (!isResponder(user)) notFound();

  const [accounts, options] = await Promise.all([getAccounts(token), getAccountOptions(token)]);

  return (
    <div className="space-y-6">
      <KavehPageHeader
        variant="band"
        eyebrow="مدیریت"
        title="حساب‌های کاربری"
        description={`${accounts.length} حساب ثبت شده است`}
        actions={<SaveAccountDialog options={options} />}
      />
      <AccountsTable accounts={accounts} options={options} currentAccountId={user.accountId} />
    </div>
  );
}

export default function AccountsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-7xl px-4 py-8">
        <Suspense fallback={<AccountsLoading />}>
          <AccountsContent />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
