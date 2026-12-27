import { KavehEmptyState } from "@darkalpha/nova-ui";
import type { ReactNode } from "react";

/** App-wide empty state, drawn with the Kaveh anchor. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <KavehEmptyState
      variant="calm"
      title={title}
      description={description}
      action={action}
      className={className}
    />
  );
}
