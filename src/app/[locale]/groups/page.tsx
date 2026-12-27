import { Badge, KavehCard, KavehNotice, KavehPageHeader } from "@darkalpha/nova-ui";
import { FolderTree, Users } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import GroupsLoading from "@/app/[locale]/groups/loading";
import { getCachedTicketGroups, getCachedUserGroups } from "@/cache";
import { AppFooter } from "@/components/layout/app-footer";
import {
  DeleteTicketGroupDialog,
  SaveTicketGroupDialog,
} from "@/features/admin/components/ticket-group-dialogs";
import { redirect } from "@/i18n/navigation";
import { isResponder } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";

async function GroupsContent() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
    return null;
  }

  const canManage = isResponder(user);
  let userGroups: Array<{ userGroupId: number; userGroupTitle: string }> = [];
  let ticketGroups: Array<{ ticketGroupId: number; ticketGroupTitle: string }> = [];

  try {
    const [ug, tg] = await Promise.all([getCachedUserGroups(token), getCachedTicketGroups(token)]);
    userGroups = ug;
    ticketGroups = tg;
  } catch (error) {
    console.error("Failed to load groups:", error);
  }

  return (
    <div className="space-y-8">
      <KavehPageHeader
        variant="band"
        eyebrow="ساختار سازمانی"
        title="مدیریت و مشاهده گروه‌ها"
        description="نمایش گروه‌های کاربری فعال در سازمان و دسته‌بندی موضوعی تیکت‌ها"
      />

      <KavehNotice
        variant="navy"
        title="گروه کاربری اختصاصی شما"
        icon={<Users className="size-5" />}
        action={
          <Badge variant="primary" appearance="solid" className="font-mono">
            GroupID: {user.userGroupId}
          </Badge>
        }
      >
        کاربر «{user.fullName || user.username}» به شناسه گروه {user.userGroupId} متصل است.
      </KavehNotice>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <KavehCard
          variant="horizon"
          className="h-full"
          eyebrow={
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {userGroups.length} گروه
            </span>
          }
          title="گروه‌های کاربری سازمان"
          description={`تعداد کل گروه‌های کاربری: ${userGroups.length}`}
        >
          <ul className="divide-border max-h-[400px] divide-y overflow-y-auto px-5 pt-3 pb-4">
            {userGroups.map((g) => {
              const isMyGroup = g.userGroupId === user.userGroupId;
              return (
                <li
                  key={g.userGroupId}
                  className={
                    isMyGroup
                      ? "border-primary bg-primary-subtle flex items-center justify-between rounded-md border-s-4 px-2 py-2.5 font-semibold"
                      : "hover:bg-surface-hover flex items-center justify-between rounded-md px-2 py-2.5 transition-colors"
                  }
                >
                  <span className="text-foreground text-sm">{g.userGroupTitle}</span>
                  <div className="flex items-center gap-2">
                    {isMyGroup ? (
                      <Badge variant="primary" size="sm">
                        گروه شما
                      </Badge>
                    ) : null}
                    <span className="text-foreground-muted font-mono text-xs">
                      ID: {g.userGroupId}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </KavehCard>

        <KavehCard
          variant="horizon"
          className="h-full"
          eyebrow={
            <span className="inline-flex items-center gap-1.5">
              <FolderTree className="size-3.5" />
              {ticketGroups.length} دسته
            </span>
          }
          title="دسته‌بندی‌های تیکت"
          description={`دسته‌های مجاز جهت ثبت درخواست: ${ticketGroups.length}`}
          headerEnd={canManage ? <SaveTicketGroupDialog /> : null}
        >
          <ul className="divide-border max-h-[400px] divide-y overflow-y-auto px-5 pt-3 pb-4">
            {ticketGroups.map((tg) => (
              <li
                key={tg.ticketGroupId}
                className="hover:bg-surface-hover flex items-center justify-between rounded-md px-2 py-2.5 transition-colors"
              >
                <span className="text-foreground text-sm">{tg.ticketGroupTitle}</span>
                <div className="flex items-center gap-1">
                  <Badge variant="secondary" size="sm" className="font-mono">
                    ID: {tg.ticketGroupId}
                  </Badge>
                  {canManage ? (
                    <>
                      <SaveTicketGroupDialog group={tg} />
                      <DeleteTicketGroupDialog group={tg} />
                    </>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </KavehCard>
      </div>
    </div>
  );
}

export default function GroupsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Suspense fallback={<GroupsLoading />}>
          <GroupsContent />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
