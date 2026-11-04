import { KavehKpiCard, type KavehKpiCardProps } from "@darkalpha/nova-ui";
import type { LucideIcon } from "lucide-react";

export interface KpiStatItem {
  title: string;
  value: number;
  icon: LucideIcon;
  description: string;
  /** `navy` highlights the headline metric; the rest use the light card with the orange edge. */
  variant?: KavehKpiCardProps["variant"];
}

interface KpiStatCardProps {
  item: KpiStatItem;
}

export function KpiStatCard({ item }: KpiStatCardProps) {
  const Icon = item.icon;

  return (
    <KavehKpiCard
      variant={item.variant ?? "light"}
      label={item.title}
      labelFa={<span className="line-clamp-1">{item.description}</span>}
      value={<span className="tabular-nums">{item.value.toLocaleString("fa-IR")}</span>}
      icon={<Icon />}
      className="nv-lift h-full"
    />
  );
}
