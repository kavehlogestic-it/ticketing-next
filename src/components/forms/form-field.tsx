"use client";

import { FormField as NovaFormField } from "@darkalpha/nova-ui";
import type { ReactNode } from "react";
import { useFormContext } from "react-hook-form";

/**
 * Nova UI FormField bound to the surrounding react-hook-form context: label,
 * error message and ARIA wiring come from the design system.
 */
export function FormField({
  name,
  label,
  description,
  required,
  children,
}: {
  name: string;
  label: string;
  description?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  const {
    formState: { errors },
  } = useFormContext();

  const error = errors[name]?.message as string | undefined;

  return (
    <NovaFormField
      id={name}
      label={label}
      description={description}
      error={error}
      required={required}
    >
      {children}
    </NovaFormField>
  );
}
