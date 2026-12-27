import { Badge, KavehCard, KavehMark } from "@darkalpha/nova-ui";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import { AppFooter } from "@/components/layout/app-footer";
import { LoginForm } from "@/features/auth/components/login-form";
import { LoginHeroShowcase } from "@/features/auth/components/login-hero-showcase";
import { redirect } from "@/i18n/navigation";
import { getCurrentUserOrNull } from "@/lib/auth/session";

async function AuthRedirectGuard() {
  const locale = await getLocale();
  const user = await getCurrentUserOrNull();

  // If user is already logged in, redirect immediately to dashboard
  if (user) {
    redirect({ href: "/dashboard", locale });
  }

  return null;
}

export default function RootLoginPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <Suspense fallback={null}>
        <AuthRedirectGuard />
      </Suspense>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-8 lg:py-16">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <LoginHeroShowcase />

          <div className="mx-auto w-full max-w-md lg:col-span-5">
            <KavehCard
              variant="horizon"
              className="shadow-md"
              eyebrow={
                <span className="flex items-center gap-2">
                  <KavehMark size={14} variant="solid" title="" />
                  پورتال دسترسی
                </span>
              }
              title="ورود به حساب کاربری"
              description="نام کاربری و کلمه عبور سازمانی خود را وارد نمایید."
              headerEnd={
                <Badge variant="secondary" size="sm">
                  SSO
                </Badge>
              }
            >
              <div className="p-5 pt-6 sm:p-6">
                <LoginForm />
              </div>
            </KavehCard>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
