"use client";

import { Alert, Button, FormField, Input, InputGroup, PasswordInput } from "@darkalpha/nova-ui";
import { LogIn, User as UserIcon } from "lucide-react";
import { useActionState, useState } from "react";

import { loginAction } from "@/features/auth/actions/login-action";
import type { AuthResult } from "@/features/auth/types";

const initialState: AuthResult = { success: false };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-5">
      <FormField id="username" label="نام کاربری" required disabled={isPending}>
        <InputGroup size="lg" start={<UserIcon />}>
          <Input
            size="lg"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="نام کاربری سازمانی خود را وارد کنید"
          />
        </InputGroup>
      </FormField>

      <FormField id="password" label="رمز عبور" required disabled={isPending}>
        <PasswordInput
          size="lg"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          placeholder="••••••••"
          showLabel="نمایش رمز"
          hideLabel="پنهان کردن رمز"
          capsLockWarning="Caps Lock روشن است"
        />
      </FormField>

      {state.error ? (
        <Alert variant="danger" className="animate-nv-shake">
          {state.error}
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        fullWidth
        ripple
        loading={isPending}
        loadingText="در حال اعتبارسنجی و ورود..."
        startIcon={<LogIn className="size-4" />}
      >
        ورود به سامانه
      </Button>
    </form>
  );
}
