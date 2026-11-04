"use client";

import { Input, type InputProps } from "@darkalpha/nova-ui";
import { useFormContext } from "react-hook-form";

import { FormField } from "@/components/forms/form-field";

interface TextFieldProps extends InputProps {
  name: string;
  label: string;
}

export function TextField({ name, label, required, ...props }: TextFieldProps) {
  const { register } = useFormContext();

  return (
    <FormField name={name} label={label} required={required}>
      <Input {...register(name)} {...props} />
    </FormField>
  );
}
