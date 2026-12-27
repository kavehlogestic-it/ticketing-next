"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@darkalpha/nova-ui";
import { Users } from "lucide-react";
import { useTranslations } from "next-intl";

import { AVAILABLE_USER_GROUP_TYPES } from "@/constants/user-groups";
import type { UserGroup } from "@/types/ticket";

const ALL = "all";

interface TicketUserGroupFilterProps {
  userGroups?: UserGroup[];
  currentUserGroupType?: string;
  onUserGroupChange: (userGroupType?: string) => void;
}

export function TicketUserGroupFilter({
  userGroups = [],
  currentUserGroupType = "",
  onUserGroupChange,
}: TicketUserGroupFilterProps) {
  const t = useTranslations("tickets.list");

  // Merge available constant values with fetched user group titles
  const userGroupMap = new Map<number, string>();
  for (const ug of userGroups) {
    userGroupMap.set(ug.userGroupId, ug.userGroupTitle);
  }

  // Ensure all allowed user group types are represented with clean titles
  const options: Array<{ id: number; title: string }> = AVAILABLE_USER_GROUP_TYPES.map((id) => ({
    id,
    title: userGroupMap.get(id) || `گروه کاربری ${id}`,
  }));

  // Also include any other user groups from backend that might not be in the constant list
  for (const ug of userGroups) {
    if (!options.some((opt) => opt.id === ug.userGroupId)) {
      options.push({ id: ug.userGroupId, title: ug.userGroupTitle });
    }
  }

  return (
    <Select
      value={currentUserGroupType || ALL}
      onValueChange={(value) => onUserGroupChange(value === ALL ? "" : value)}
    >
      <SelectTrigger aria-label={t("userGroupFilter")} className="min-w-[180px] sm:min-w-[220px]">
        <span className="flex items-center gap-2">
          <Users className="text-foreground-muted size-4" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{t("allUserGroups")}</SelectItem>
        {options.map((opt) => (
          <SelectItem key={opt.id} value={String(opt.id)}>
            {opt.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
